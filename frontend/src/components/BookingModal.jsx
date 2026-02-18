import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { X, Calendar, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

// Generate predefined slots from resource start/end time and slotDuration
function useTimeSlots(resource) {
    return useMemo(() => {
        if (!resource?.startTime || !resource?.endTime || !resource?.slotDuration) return [];
        const [sh, sm] = (resource.startTime || '08:00').substring(0, 5).split(':').map(Number);
        const [eh, em] = (resource.endTime || '18:00').substring(0, 5).split(':').map(Number);
        const duration = resource.slotDuration || 60;
        const slots = [];
        let h = sh, m = sm;
        while (h < eh || (h === eh && m < em)) {
            const start = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            m += duration;
            if (m >= 60) { h += Math.floor(m / 60); m = m % 60; }
            if (h > eh || (h === eh && m > em)) break;
            const end = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            slots.push({ start, end, label: `${start} - ${end}` });
        }
        return slots;
    }, [resource]);
}

export default function BookingModal({ resource, onClose, onSuccess }) {
    const { user } = useAuth();
    const [bookingDate, setBookingDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const timeSlots = useTimeSlots(resource);

    const handleSubmit = async (e) => {
        e.preventDefault();
        let st = selectedSlot?.start ?? startTime;
        let et = selectedSlot?.end ?? endTime;
        if (timeSlots.length > 0 && !selectedSlot) {
            toast.error('Please select a time slot');
            return;
        }
        if (timeSlots.length === 0 && (!st || !et)) {
            toast.error('Please enter start and end time');
            return;
        }
        st = (st?.length === 5 ? st + ':00' : st) || timeSlots[0]?.start + ':00';
        et = (et?.length === 5 ? et + ':00' : et) || timeSlots[0]?.end + ':00';
        try {
            await api.post('/bookings', {
                resourceId: resource.id,
                userId: user.id,
                bookingDate,
                startTime: st,
                endTime: et
            });
            toast.success('Booking requested successfully!');
            onSuccess();
            onClose();
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data || 'Failed to request booking';
            toast.error(typeof msg === 'string' ? msg : 'Failed to request booking');
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full"
                >
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex justify-between items-center">
                        <h3 className="text-lg leading-6 font-bold text-white flex items-center" id="modal-title">
                            <Calendar className="mr-2 h-5 w-5" /> Book {resource.name}
                        </h3>
                        <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="px-6 py-6 pb-4">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Calendar className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="date"
                                        required
                                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        value={bookingDate}
                                        onChange={(e) => setBookingDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    <Clock className="inline h-4 w-4 mr-1" /> Time Slot
                                </label>
                                {timeSlots.length > 0 ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                                        {timeSlots.map((slot) => (
                                            <button
                                                key={slot.label}
                                                type="button"
                                                onClick={() => setSelectedSlot(slot)}
                                                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${selectedSlot?.label === slot.label
                                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                                        : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/50'
                                                    }`}
                                            >
                                                {slot.label}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Start Time</label>
                                            <input
                                                type="time"
                                                required={timeSlots.length === 0}
                                                className="block w-full px-3 py-2 border border-gray-300 rounded-lg"
                                                value={startTime}
                                                onChange={(e) => setStartTime(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">End Time</label>
                                            <input
                                                type="time"
                                                required={timeSlots.length === 0}
                                                className="block w-full px-3 py-2 border border-gray-300 rounded-lg"
                                                value={endTime}
                                                onChange={(e) => setEndTime(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="bg-blue-50 p-4 rounded-lg flex items-start">
                                <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
                                <p className="text-sm text-blue-700">
                                    Booking requests are subject to admin approval. You will be notified via the dashboard.
                                </p>
                            </div>

                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                <button
                                    type="submit"
                                    className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-base font-medium text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                                >
                                    Confirm Booking
                                </button>
                                <button
                                    type="button"
                                    className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-3 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                                    onClick={onClose}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
