import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { Calendar, Clock, XCircle, ChevronRight, MapPin, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/my-bookings');
            setBookings(response.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (id) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            try {
                await api.put(`/bookings/${id}/cancel`);
                toast.success('Booking cancelled successfully');
                fetchBookings();
            } catch (error) {
                toast.error('Failed to cancel booking');
            }
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                    <p className="mt-1 text-gray-500">Track and manage your resource reservations</p>
                </div>
            </div>

            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                <ul className="divide-y divide-gray-100">
                    <AnimatePresence>
                        {bookings.length > 0 ? (
                            bookings.map((booking, index) => (
                                <motion.li
                                    key={booking.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="hover:bg-gray-50 transition-colors"
                                >
                                    <div className="px-6 py-5 sm:px-8">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-4">
                                                <div className={`flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-600' :
                                                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-600' :
                                                            booking.status === 'REJECTED' ? 'bg-red-100 text-red-600' :
                                                                booking.status === 'CLOSED' ? 'bg-gray-100 text-gray-600' :
                                                                    'bg-gray-200 text-gray-500'
                                                    }`}>
                                                    <Calendar className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <p className="text-lg font-semibold text-gray-900">
                                                        {booking.resource?.name}
                                                    </p>
                                                    <div className="flex items-center text-sm text-gray-500 mt-1 space-x-3">
                                                        <span className="flex items-center">
                                                            <MapPin className="h-3.5 w-3.5 mr-1" />
                                                            {booking.resource?.type}
                                                        </span>
                                                        <span className="flex items-center">
                                                            <Clock className="h-3.5 w-3.5 mr-1" />
                                                            {format(new Date(booking.bookingDate), 'MMM d, yyyy')} • {booking.startTime.substring(0, 5)} - {booking.endTime.substring(0, 5)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center space-x-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wide
                          ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-700 border border-green-200' :
                                                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                                                            booking.status === 'REJECTED' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                                booking.status === 'CLOSED' ? 'bg-gray-100 text-gray-600 border border-gray-200' :
                                                                    'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                                                    {booking.status}
                                                </span>

                                                {booking.status === 'PENDING' && (
                                                    <button
                                                        onClick={() => handleCancel(booking.id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-red-50"
                                                        title="Cancel Booking"
                                                    >
                                                        <XCircle className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {booking.rejectReason && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                className="mt-3 flex items-start text-sm text-red-600 bg-red-50 p-3 rounded-lg"
                                            >
                                                <AlertCircle className="h-4 w-4 mr-2 mt-0.5" />
                                                <span><span className="font-semibold">Reason:</span> {booking.rejectReason}</span>
                                            </motion.div>
                                        )}
                                    </div>
                                </motion.li>
                            ))
                        ) : (
                            <li className="px-6 py-12 text-center text-gray-500">
                                <div className="mx-auto h-24 w-24 text-gray-300 mb-4 bg-gray-50 rounded-full flex items-center justify-center">
                                    <Calendar className="h-10 w-10" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">No bookings yet</h3>
                                <p className="mt-1 text-gray-500">You haven't made any resource bookings.</p>
                            </li>
                        )}
                    </AnimatePresence>
                </ul>
            </div>
        </motion.div>
    );
}
