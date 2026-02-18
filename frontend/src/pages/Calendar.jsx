import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function Calendar() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [bookings, setBookings] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/bookings');
                setBookings(res.data);
            } catch (error) {
                toast.error('Failed to load bookings');
            }
        };
        fetchBookings();
    }, []);

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = [];
    let day = startDate;
    while (day <= endDate) {
        days.push(day);
        day = addDays(day, 1);
    }

    const getBookingsForDate = (d) =>
        bookings.filter(b => {
            try {
                return b.bookingDate && isSameDay(parseISO(b.bookingDate), d);
            } catch {
                return false;
            }
        });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Calendar</h1>
                <p className="mt-1 text-gray-500">View your bookings in a calendar</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="p-4 flex items-center justify-between border-b border-gray-100">
                    <button
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                        className="p-2 rounded-lg hover:bg-gray-100"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <h2 className="text-lg font-semibold">{format(currentDate, 'MMMM yyyy')}</h2>
                    <button
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                        className="p-2 rounded-lg hover:bg-gray-100"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4">
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {dayNames.map((name) => (
                            <div key={name} className="text-center text-xs font-semibold text-gray-500 py-2">
                                {name}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {days.map((d) => {
                            const dayBookings = getBookingsForDate(d);
                            const hasBookings = dayBookings.length > 0;
                            const isSelected = selectedDate && isSameDay(d, selectedDate);
                            const isCurrentMonth = isSameMonth(d, currentDate);
                            return (
                                <button
                                    key={d.toISOString()}
                                    onClick={() => setSelectedDate(d)}
                                    className={`min-h-[4rem] p-2 rounded-lg text-sm text-left border transition-colors ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-900'
                                        } ${isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50' : 'hover:bg-gray-50'}
                                    ${hasBookings ? 'border-indigo-200 bg-indigo-50/30' : 'border-transparent'}`}
                                >
                                    {format(d, 'd')}
                                    {hasBookings && (
                                        <div className="mt-1 flex gap-0.5 flex-wrap">
                                            {dayBookings.slice(0, 2).map((b) => (
                                                <span
                                                    key={b.id}
                                                    className={`w-1.5 h-1.5 rounded-full ${b.status === 'APPROVED' ? 'bg-green-500' :
                                                            b.status === 'PENDING' ? 'bg-yellow-500' :
                                                                'bg-red-500'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {selectedDate && (
                    <div className="border-t border-gray-100 p-4 bg-gray-50/50">
                        <h3 className="text-sm font-semibold mb-2">{format(selectedDate, 'EEEE, MMM d')}</h3>
                        {getBookingsForDate(selectedDate).length > 0 ? (
                            <ul className="space-y-2">
                                {getBookingsForDate(selectedDate).map((b) => (
                                    <li key={b.id} className="flex items-center justify-between text-sm">
                                        <span>{b.resource?.name}</span>
                                        <span className="text-gray-500">{b.startTime?.substring?.(0, 5)} - {b.endTime?.substring?.(0, 5)}</span>
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${b.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                                                b.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>{b.status}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-500">No bookings on this day</p>
                        )}
                    </div>
                )}
            </div>
        </motion.div>
    );
}
