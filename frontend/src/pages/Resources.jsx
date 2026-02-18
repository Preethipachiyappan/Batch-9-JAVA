import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosConfig';
import { Plus, Edit, Trash, Calendar, MapPin, Clock, Users } from 'lucide-react';
import ResourceModal from '../components/ResourceModal';
import BookingModal from '../components/BookingModal';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function Resources() {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedResource, setSelectedResource] = useState(null);

    const fetchResources = async () => {
        try {
            const endpoint = user.role === 'ADMIN' ? '/admin/resources' : '/resources';
            const response = await api.get(endpoint);
            setResources(response.data);
        } catch (error) {
            console.error('Error fetching resources:', error);
            toast.error('Failed to load resources');
        }
    };

    useEffect(() => {
        fetchResources();
    }, [user]);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this resource?')) {
            try {
                await api.delete(`/admin/resources/${id}`);
                toast.success('Resource deleted successfully');
                fetchResources();
            } catch (error) {
                toast.error('Failed to delete resource');
            }
        }
    };

    const openEditModal = (resource) => {
        setSelectedResource(resource);
        setIsResourceModalOpen(true);
    };

    const openBookingModal = (resource) => {
        setSelectedResource(resource);
        setIsBookingModalOpen(true);
    };

    const handleModalClose = () => {
        setIsResourceModalOpen(false);
        setIsBookingModalOpen(false);
        setSelectedResource(null);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
                    <p className="mt-1 text-gray-500">Manage and book campus facilities</p>
                </div>
                {user.role === 'ADMIN' && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsResourceModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Add Resource
                    </motion.button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                    {resources.map((resource, index) => (
                        <motion.div
                            key={resource.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="group bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
                        >
                            <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-500 relative p-6 flex flex-col justify-end">
                                <div className="absolute top-4 right-4">
                                    <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${resource.active
                                            ? 'bg-green-400/20 text-white backdrop-blur-md border border-white/20'
                                            : 'bg-red-400/20 text-white backdrop-blur-md border border-white/20'
                                        }`}>
                                        {resource.active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-1 group-hover:translate-x-1 transition-transform">{resource.name}</h3>
                                <p className="text-indigo-100 text-sm font-medium">{resource.type}</p>

                                {/* Decorative circles */}
                                <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                                <div className="absolute top-8 left-8 w-16 h-16 bg-black/10 rounded-full blur-xl" />
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-center text-gray-600">
                                    <Users className="w-4 h-4 mr-3 text-indigo-400" />
                                    <span className="text-sm font-medium">Capacity: {resource.capacity}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Clock className="w-4 h-4 mr-3 text-indigo-400" />
                                    <span className="text-sm font-medium">{resource.startTime} - {resource.endTime}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Calendar className="w-4 h-4 mr-3 text-indigo-400" />
                                    <span className="text-sm font-medium">Slot Duration: {resource.slotDuration} min</span>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    {user.role === 'ADMIN' ? (
                                        <>
                                            <button
                                                onClick={() => openEditModal(resource)}
                                                className="flex-1 flex justify-center items-center px-4 py-2 border border-gray-200 shadow-sm text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                                            >
                                                <Edit className="h-4 w-4 mr-2" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(resource.id)}
                                                className="flex-1 flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-red-500 hover:bg-red-600 transition-colors"
                                            >
                                                <Trash className="h-4 w-4 mr-2" />
                                                Delete
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={() => openBookingModal(resource)}
                                            disabled={!resource.active}
                                            className="w-full flex justify-center items-center px-4 py-3 border border-transparent shadow-lg text-sm font-bold rounded-xl text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all active:scale-95"
                                        >
                                            <Calendar className="h-4 w-4 mr-2" />
                                            Book Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {isResourceModalOpen && (
                    <ResourceModal
                        resource={selectedResource}
                        onClose={handleModalClose}
                        onSuccess={fetchResources}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isBookingModalOpen && selectedResource && (
                    <BookingModal
                        resource={selectedResource}
                        onClose={handleModalClose}
                        onSuccess={fetchResources}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
}
