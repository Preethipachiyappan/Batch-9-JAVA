import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { User, Shield, Phone, Mail, Edit, Trash, Check, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [isEditing, setIsEditing] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleEdit = (user) => {
        setIsEditing(user.id);
        setEditForm({ ...user });
    };

    const handleSave = async () => {
        try {
            await api.put(`/admin/users/${isEditing}`, editForm);
            toast.success('User updated successfully');
            setIsEditing(null);
            fetchUsers();
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data || 'Failed to update user';
            toast.error(typeof msg === 'string' ? msg : 'Failed to update user');
        }
    };

    const toggleStatus = async (user) => {
        try {
            await api.put(`/admin/users/${user.id}`, {
                ...user,
                active: !user.active
            });
            toast.success(`User ${!user.active ? 'activated' : 'deactivated'}`);
            fetchUsers();
        } catch (error) {
            const msg = error.response?.data?.error || error.response?.data || 'Failed to change user status';
            toast.error(typeof msg === 'string' ? msg : 'Failed to change user status');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${id}`);
                toast.success('User deleted successfully');
                fetchUsers();
            } catch (error) {
                const msg = error.response?.data?.error || error.response?.data || 'Failed to delete user';
                toast.error(typeof msg === 'string' ? msg : 'Failed to delete user');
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
                    <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
                    <p className="mt-1 text-gray-500">View and update user accounts</p>
                </div>
            </div>

            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            <AnimatePresence>
                                {users.map((user, index) => (
                                    <motion.tr
                                        key={user.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="hover:bg-gray-50 transition-colors"
                                    >
                                        {isEditing === user.id ? (
                                            <>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="text"
                                                        value={editForm.name}
                                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                        className="border p-2 rounded w-full border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                                                        placeholder="Name"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="text"
                                                        value={editForm.phone}
                                                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                                        className="border p-2 rounded w-full border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                                                        placeholder="Phone"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <select
                                                        value={editForm.role}
                                                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                                        className="border p-2 rounded w-full border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                                                    >
                                                        <option value="STUDENT">Student</option>
                                                        <option value="STAFF">Staff</option>
                                                        <option value="ADMIN">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-gray-400 text-sm">Cannot change status in edit mode</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button onClick={handleSave} className="text-green-600 hover:text-green-900 mr-3"><Check className="h-5 w-5" /></button>
                                                    <button onClick={() => setIsEditing(null)} className="text-gray-500 hover:text-gray-700"><X className="h-5 w-5" /></button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10">
                                                            <span className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-bold">
                                                                {user.name?.charAt(0)}
                                                            </span>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                                            <div className="text-sm text-gray-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 flex items-center"><Phone className="h-4 w-4 mr-2 text-gray-400" /> {user.phone}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                                            user.role === 'STAFF' ? 'bg-blue-100 text-blue-800' :
                                                                'bg-green-100 text-green-800'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button
                                                        onClick={() => toggleStatus(user)}
                                                        className={`px-2 py-1 text-xs font-semibold rounded-full border transition-colors ${user.active
                                                            ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                                            }`}
                                                    >
                                                        {user.active ? 'Active' : 'Inactive'}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button onClick={() => handleEdit(user)} className="text-indigo-600 hover:text-indigo-900 mr-3">
                                                        <Edit className="h-5 w-5" />
                                                    </button>
                                                    <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-900">
                                                        <Trash className="h-5 w-5" />
                                                    </button>
                                                </td>
                                            </>
                                        )}
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
}
