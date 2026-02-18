package com.campus.booking.service;

import com.campus.booking.dto.BookingRequest;
import com.campus.booking.enums.BookingStatus;
import com.campus.booking.enums.Role;
import com.campus.booking.model.Booking;
import com.campus.booking.model.Resource;
import com.campus.booking.model.User;
import com.campus.booking.repository.BookingRepository;
import com.campus.booking.repository.ResourceRepository;
import com.campus.booking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public Booking createBooking(Long userId, BookingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Resource resource = resourceRepository.findById(request.getResourceId())
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        if (!resource.isActive()) {
            throw new RuntimeException("Resource is not active");
        }

        // Basic validation
        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new RuntimeException("Start time must be before end time");
        }

        // Check resource availability hours
        if (request.getStartTime().isBefore(resource.getStartTime()) ||
                request.getEndTime().isAfter(resource.getEndTime())) {
            throw new RuntimeException("Booking time must be within resource working hours");
        }

        // Check for overlaps with APPROVED bookings
        boolean overlap = bookingRepository.existsOverlappingBooking(
                request.getResourceId(),
                request.getBookingDate(),
                request.getStartTime(),
                request.getEndTime());

        if (overlap) {
            throw new RuntimeException("Time slot is already booked");
        }

        Booking booking = Booking.builder()
                .user(user)
                .resource(resource)
                .bookingDate(request.getBookingDate())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .status(BookingStatus.PENDING)
                .build();

        return bookingRepository.save(booking);
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getBookingsByStatus(BookingStatus status) {
        return bookingRepository.findByStatus(status);
    }

    public Booking updateBookingStatus(Long bookingId, BookingStatus status, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // If approving, check again for overlaps (in case another pending was approved
        // meanwhile)
        if (status == BookingStatus.APPROVED) {
            boolean overlap = bookingRepository.existsOverlappingBooking(
                    booking.getResource().getId(),
                    booking.getBookingDate(),
                    booking.getStartTime(),
                    booking.getEndTime());
            if (overlap) {
                // Reject instead? Or throw?
                // Throwing is safer.
                throw new RuntimeException("Cannot approve: Time slot is already booked");
            }
        }

        booking.setStatus(status);
        if (reason != null && !reason.isEmpty()) {
            booking.setRejectReason(reason);
        }
        return bookingRepository.save(booking);
    }

    // Auto-close expired bookings every minute
    @Scheduled(fixedRate = 60000)
    public void closeExpiredBookings() {
        // Find APPROVED bookings where end time is past
        // This is complex with date + time.
        // We can fetch all APPROVED bookings for today or past days?
        // Simpler: Fetch all APPROVED. Filter manually.
        // Optimization: Create query "findByStatusAndBookingDateBeforeOr(date, time)"

        List<Booking> activeBookings = bookingRepository.findByStatus(BookingStatus.APPROVED);
        LocalDateTime now = LocalDateTime.now();

        for (Booking booking : activeBookings) {
            LocalDateTime bookingEnd = LocalDateTime.of(booking.getBookingDate(), booking.getEndTime());
            if (bookingEnd.isBefore(now)) {
                booking.setStatus(BookingStatus.CLOSED);
                bookingRepository.save(booking);
            }
        }
    }

    public Booking cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only cancel your own bookings");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Only pending bookings can be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }
}
