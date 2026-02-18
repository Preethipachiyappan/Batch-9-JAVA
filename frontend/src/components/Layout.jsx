import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    CalendarDays,
    Users,
    LogOut,
    Menu,
    X,
    School,
    Clock,
    UserCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

export default function Layout() {
    const { user, logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'STAFF', 'STUDENT'] },
        { name: 'Profile', path: '/profile', icon: UserCircle, roles: ['ADMIN', 'STAFF', 'STUDENT'] },
        { name: 'My Bookings', path: '/my-bookings', icon: Clock, roles: ['STAFF', 'STUDENT'] },
        { name: 'Calendar', path: '/calendar', icon: CalendarDays, roles: ['ADMIN', 'STAFF', 'STUDENT'] },
        { name: 'All Bookings', path: '/admin/bookings', icon: CalendarDays, roles: ['ADMIN'] },
        { name: 'Resources', path: '/resources', icon: School, roles: ['ADMIN', 'STAFF', 'STUDENT'] },
        { name: 'Users', path: '/admin/users', icon: Users, roles: ['ADMIN'] },
    ];

    const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-white/80 backdrop-blur-xl border-r border-gray-100">
            <div className="flex items-center justify-center h-20 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white">
                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-600">
                    Campus<span className="font-light text-gray-800">Booking</span>
                </span>
            </div>

            <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
                {filteredNavItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setIsSidebarOpen(false)}
                            className="relative group block"
                        >
                            <div className={clsx(
                                'flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200',
                                isActive
                                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            )}>
                                <item.icon className={clsx(
                                    "mr-3 h-5 w-5 transition-colors",
                                    isActive ? "text-indigo-600" : "text-gray-400 group-hover:text-indigo-500"
                                )} />
                                {item.name}
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-indigo-600"
                                    />
                                )}
                            </div>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                <div className="flex items-center mb-4 p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md">
                        {user?.name?.charAt(0)}
                    </div>
                    <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate capitalize">{user?.role?.toLowerCase()}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 transition-colors group"
                >
                    <LogOut className="mr-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-72 shadow-xl z-20">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsSidebarOpen(false)}
                            className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm md:hidden"
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 left-0 z-50 w-72 bg-white md:hidden shadow-2xl"
                        >
                            <div className="absolute top-4 right-4 z-50">
                                <button onClick={() => setIsSidebarOpen(false)} className="p-2 bg-gray-100 rounded-full">
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <SidebarContent />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex flex-col flex-1 overflow-hidden relative">
                {/* Mobile Header */}
                <header className="flex items-center justify-between md:hidden px-4 py-3 bg-white/80 backdrop-blur-md border-b border-gray-200 z-10 sticky top-0">
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-600">
                        CampusBooking
                    </span>
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
