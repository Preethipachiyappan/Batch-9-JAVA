import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';
import StatCard from '../components/StatCard';
import { Users, Calendar, CheckCircle, Clock, ArrowRight, School, Bell, Check, X, XCircle } from 'lucide-react';
import { format, isToday, isAfter, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

function QuickApprovalRow({ booking, onUpdate }) {
    const handleStatus = async (status) => {
        try {
            await api.put(`/admin/bookings/${booking.id}`, null, {
                params: { status, reason: status === 'REJECTED' ? prompt('Rejection reason (optional):') || '' : '' }
            });
            toast.success(`Booking ${status.toLowerCase()}`);
            onUpdate();
        } catch (e) {
            toast.error('Failed to update');
        }
    };
    return (
        <div className="px-6 py-4 flex justify-between items-center">
            <div>
                <p className="text-sm font-semibold">{booking.resource?.name}</p>
                <p className="text-xs text-gray-500">{booking.user?.name} • {format(new Date(booking.bookingDate), 'MMM d')}</p>
            </div>
            <div className="flex gap-2">
                <button onClick={() => handleStatus('APPROVED')} className="p-1.5 rounded-full bg-green-100 text-green-600 hover:bg-green-200">
                    <Check className="w-4 h-4" />
                </button>
                <button onClick={() => handleStatus('REJECTED')} className="p-1.5 rounded-full bg-red-100 text-red-600 hover:bg-red-200">
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalBookings: 0,
        activeBookings: 0,
        pendingBookings: 0,
        rejectedBookings: 0,
        totalUsers: 0,
        totalResources: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [upcomingBookings, setUpcomingBookings] = useState([]);
    const [pendingForAdmin, setPendingForAdmin] = useState([]);
    const [notifications, setNotifications] = useState([]);

    const fetchData = async () => {
            try {
                let bookingsRes;
                if (user?.role === 'ADMIN') {
                    bookingsRes = await api.get('/admin/bookings');
                } else {
                    bookingsRes = await api.get('/my-bookings');
                }

                const bookings = bookingsRes.data;
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const upcoming = bookings.filter(b => {
                    const d = parseISO(b.bookingDate);
                    return d >= today && ['PENDING', 'APPROVED'].includes(b.status);
                }).sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate)).slice(0, 5);

                setStats(prev => ({
                    ...prev,
                    totalBookings: bookings.length,
                    activeBookings: bookings.filter(b => b.status === 'APPROVED').length,
                    pendingBookings: bookings.filter(b => b.status === 'PENDING').length,
                    rejectedBookings: bookings.filter(b => b.status === 'REJECTED').length
                }));

                setRecentBookings(bookings.slice(0, 5));
                setUpcomingBookings(upcoming);

                if (user?.role === 'ADMIN') {
                    const [usersRes, resourcesRes] = await Promise.all([
                        api.get('/admin/users'),
                        api.get('/admin/resources')
                    ]);
                    setStats(prev => ({
                        ...prev,
                        totalUsers: usersRes.data.length,
                        totalResources: resourcesRes.data.length
                    }));
                    setPendingForAdmin(bookings.filter(b => b.status === 'PENDING'));
                    setNotifications(bookings.filter(b => b.status === 'PENDING').map(b => ({
                        type: 'pending',
                        message: `${b.user?.name} requested ${b.resource?.name}`,
                        id: b.id
                    })));
                } else {
                    setNotifications(bookings.filter(b => b.status === 'APPROVED' || b.status === 'REJECTED')
                        .slice(0, 5).map(b => ({
                            type: b.status === 'APPROVED' ? 'approved' : 'rejected',
                            message: `${b.resource?.name}: ${b.status}`,
                            id: b.id
                        })));
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

    useEffect(() => {
        fetchData();
    }, [user]);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8"
        >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="mt-1 text-gray-500">Welcome back, <span className="font-semibold text-indigo-600">{user?.name}</span>!</p>
                </div>
                <div className="mt-4 md:mt-0 px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100 text-sm text-gray-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                    {format(new Date(), 'EEEE, MMMM do, yyyy')}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Bookings"
                    value={stats.totalBookings}
                    icon={Calendar}
                    color="text-indigo-600"
                    index={0}
                />
                <StatCard
                    title="Active Bookings"
                    value={stats.activeBookings}
                    icon={CheckCircle}
                    color="text-green-600"
                    index={1}
                />
                <StatCard
                    title="Pending Requests"
                    value={stats.pendingBookings}
                    icon={Clock}
                    color="text-yellow-600"
                    index={2}
                />
                <StatCard
                    title="Rejected"
                    value={stats.rejectedBookings}
                    icon={XCircle}
                    color="text-red-600"
                    index={3}
                />
                {user?.role === 'ADMIN' && (
                    <>
                        <StatCard
                            title="Total Users"
                            value={stats.totalUsers}
                            icon={Users}
                            color="text-blue-600"
                            index={4}
                        />
                        <StatCard
                            title="Resources"
                            value={stats.totalResources}
                            icon={School}
                            color="text-purple-600"
                            index={5}
                        />
                    </>
                )}
            </div>

            {/* Notifications */}
            {notifications.length > 0 && (
                <motion.div variants={item} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-amber-50/50">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center">
                            <Bell className="w-5 h-5 mr-2 text-amber-600" /> Notifications
                        </h2>
                    </div>
                    <div className="divide-y divide-gray-100 max-h-40 overflow-y-auto">
                        {notifications.slice(0, 5).map((n) => (
                            <div key={n.id} className="px-6 py-3 flex items-center">
                                <span className={`text-sm ${n.type === 'approved' ? 'text-green-600' : n.type === 'rejected' ? 'text-red-600' : 'text-amber-600'}`}>
                                    {n.message}
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Admin: Quick Approval Panel */}
            {user?.role === 'ADMIN' && pendingForAdmin.length > 0 && (
                <motion.div variants={item} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-yellow-50/50">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center">
                            <Clock className="w-5 h-5 mr-2 text-yellow-600" /> Pending Requests
                        </h2>
                        <Link to="/admin/bookings" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                            View all
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {pendingForAdmin.slice(0, 3).map((booking) => (
                            <QuickApprovalRow key={booking.id} booking={booking} onUpdate={fetchData} />
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Upcoming Bookings */}
            {upcomingBookings.length > 0 && (
                <motion.div variants={item} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-green-50/50">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center">
                            <Calendar className="w-5 h-5 mr-2 text-green-600" /> Upcoming Bookings
                        </h2>
                        <Link to="/my-bookings" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                            View all
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {upcomingBookings.map((booking) => (
                            <div key={booking.id} className="px-6 py-4 flex justify-between items-center">
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">{booking.resource?.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {format(new Date(booking.bookingDate), 'MMM d, yyyy')} • {booking.startTime?.substring?.(0, 5)} - {booking.endTime?.substring?.(0, 5)}
                                    </p>
                                </div>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {booking.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            <motion.div variants={item} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-indigo-500" /> Recent Activity
                    </h2>
                </div>
                <div className="divide-y divide-gray-100">
                    {recentBookings.length > 0 ? (
                        recentBookings.map((booking) => (
                            <motion.div
                                key={booking.id}
                                whileHover={{ backgroundColor: "rgba(249, 250, 251, 0.5)" }}
                                className="px-6 py-4 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className={`p-2 rounded-lg ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-600' :
                                                booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-600' :
                                                    booking.status === 'REJECTED' ? 'bg-red-100 text-red-600' :
                                                        booking.status === 'CLOSED' ? 'bg-gray-100 text-gray-600' :
                                                            'bg-gray-100 text-gray-500'
                                            }`}>
                                            {booking.status === 'APPROVED' ? <CheckCircle className="w-5 h-5" /> :
                                                booking.status === 'PENDING' ? <Clock className="w-5 h-5" /> :
                                                    <ArrowRight className="w-5 h-5 rotate-45" />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{booking.resource?.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {format(new Date(booking.bookingDate), 'MMM d, yyyy')} • {booking.startTime.substring(0, 5)} - {booking.endTime.substring(0, 5)}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full 
                    ${booking.status === 'APPROVED' ? 'bg-green-100 text-green-700 border border-green-200' :
                                            booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                                                booking.status === 'REJECTED' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                    booking.status === 'CLOSED' ? 'bg-gray-100 text-gray-700 border border-gray-200' :
                                                        'bg-gray-100 text-gray-600'}`}>
                                        {booking.status}
                                    </span>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="px-6 py-8 text-center text-gray-500">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                                <Calendar className="w-6 h-6 text-gray-400" />
                            </div>
                            <p>No recent bookings found.</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}
