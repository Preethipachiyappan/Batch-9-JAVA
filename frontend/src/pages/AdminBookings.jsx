import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { Check, X, Calendar, Clock, User, Mail, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/admin/bookings');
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

    const handleStatusUpdate = async (id, status) => {
        let reason = '';
        if (status === 'REJECTED') {
            reason = prompt('Enter rejection reason (optional):');
            if (reason === null) return; // Cancelled prompt
        }

        try {
            await api.put(`/admin/bookings/${id}`, null, {
                params: { status, reason }
            });
            toast.success(`Booking ${status.toLowerCase()} successfully`);
            fetchBookings();
        } catch (error) {
            toast.error(error.response?.data?.error || `Failed to ${status.toLowerCase()} booking`);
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
                    <h1 className="text-3xl font-bold text-gray-900">Manage Bookings</h1>
                    <p className="mt-1 text-gray-500">Approve or reject resource requests</p>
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
                                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                                            {/* User & Resource Info */}
                                            <div className="flex items-start space-x-4">
                                                <div className="flex-shrink-0">
                                                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                                        {booking.user?.name?.charAt(0)}
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{booking.user?.name}</p>
                                                    <p className="text-xs text-gray-500 flex items-center">
                                                        <Mail className="w-3 h-3 mr-1" /> {booking.user?.email}
                                                    </p>
                                                    <p className="mt-1 text-base font-semibold text-indigo-600">
                                                        {booking.resource?.name}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Date & Time */}
                                            <div className="flex flex-col md:items-end">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {format(new Date(booking.bookingDate), 'PPP')}
                                                </div>
                                                <div className="flex items-center text-sm text-gray-600 mt-1">
                                                    <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                                    {booking.startTime} - {booking.endTime}
                                                </div>
                                            </div>

                                            {/* Status & Actions */}
                                            <div className="flex items-center space-x-3">
                                                {booking.status === 'PENDING' ? (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => handleStatusUpdate(booking.id, 'APPROVED')}
                                                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                                        >
                                                            <Check className="h-3 w-3 mr-1" />
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusUpdate(booking.id, 'REJECTED')}
                                                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                                        >
                                                            <X className="h-3 w-3 mr-1" />
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wide
                              ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-700 border border-green-200' :
                                                            booking.status === 'REJECTED' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                                booking.status === 'CLOSED' ? 'bg-gray-100 text-gray-600 border border-gray-200' :
                                                                    'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                                                        {booking.status}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {booking.rejectReason && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                className="mt-3 flex items-start text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100"
                                            >
                                                <AlertTriangle className="h-4 w-4 mr-2 mt-0.5" />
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
                                <h3 className="text-lg font-medium text-gray-900">No bookings found</h3>
                                <p className="mt-1 text-gray-500">There are no booking requests to display.</p>
                            </li>
                        )}
                    </AnimatePresence>
                </ul>
            </div>
        </motion.div>
    );
}
