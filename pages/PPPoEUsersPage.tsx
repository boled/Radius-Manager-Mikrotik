
import React, { useState, useMemo, useEffect } from 'react';
import { PPPoEUser } from '../types';
import { UsersIcon, EditIcon, DeleteIcon, SearchIcon, XIcon, FilterIcon, PlusIcon } from '../components/Icons';
import { getPPPoEUsers, addPPPoEUser, updatePPPoEUser, deletePPPoEUsers, updatePPPoEUserStatus } from '../services/mikrotikAPI';
import Spinner from '../components/Spinner';
import ToggleSwitch from '../components/ToggleSwitch';
import { useToast } from '../components/ToastProvider';

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (userData: Omit<PPPoEUser, 'id' | 'lastLoggedIn' | 'status'>) => void;
    user: PPPoEUser | null;
}

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSave, user }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        service: 'pppoe',
        profile: '',
        callerId: 'auto',
    });

    useEffect(() => {
        if (isOpen) {
            if (user) {
                setFormData({
                    username: user.username,
                    password: '', // Never pre-fill password for security
                    service: user.service,
                    profile: user.profile,
                    callerId: user.callerId,
                });
            } else {
                // Reset for new user
                setFormData({
                    username: '',
                    password: '',
                    service: 'pppoe',
                    profile: 'default',
                    callerId: 'auto',
                });
            }
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg dark:bg-slate-800">
                <div className="flex justify-between items-center p-5 border-b dark:border-slate-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{user ? 'Edit PPPoE User' : 'Add New PPPoE User'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <XIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                                <input type="text" name="username" id="username" value={formData.username} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                                <input type="password" name="password" id="password" value={formData.password} onChange={handleChange} placeholder={user ? "Leave blank to keep current" : ""} required={!user} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                            </div>
                        </div>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="service" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Service</label>
                                <select name="service" id="service" value={formData.service} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                                    <option value="pppoe">pppoe</option>
                                    <option value="any">any</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="profile" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Profile</label>
                                <input type="text" name="profile" id="profile" value={formData.profile} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="callerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Caller ID</label>
                            <input type="text" name="callerId" id="callerId" value={formData.callerId} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"/>
                        </div>
                    </div>
                    <div className="p-5 bg-gray-50 border-t flex justify-end space-x-3 dark:bg-slate-900 dark:border-slate-700">
                        <button type="button" onClick={onClose} className="bg-white text-gray-700 font-bold py-2 px-4 rounded-lg border hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-600">
                            Cancel
                        </button>
                        <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">
                            {user ? 'Save Changes' : 'Create User'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const PPPoEUsersPage: React.FC = () => {
    const [users, setUsers] = useState<PPPoEUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'All' | 'Online' | 'Offline'>('All');
    const [selectedUserIds, setSelectedUserIds] = useState<Set<number>>(new Set());
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<PPPoEUser | null>(null);
    const toast = useToast();

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const fetchedUsers = await getPPPoEUsers();
            setUsers(fetchedUsers);
        } catch (error) {
            console.error("Failed to fetch PPPoE users:", error);
            toast.error("Failed to fetch PPPoE users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        let filtered = users;

        if (statusFilter !== 'All') {
            filtered = filtered.filter(user => user.status === statusFilter);
        }

        if (searchQuery.trim() !== '') {
            filtered = filtered.filter(user =>
                user.username.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return filtered;
    }, [searchQuery, statusFilter, users]);

    useEffect(() => {
        setSelectedUserIds(new Set());
    }, [searchQuery, statusFilter]);
    
    const handleStatusToggle = async (userId: number, currentStatus: 'Online' | 'Offline') => {
        const newStatus = currentStatus === 'Online' ? 'Offline' : 'Online';
        setUsers(currentUsers => currentUsers.map(user => user.id === userId ? { ...user, status: newStatus } : user));
        try {
            await updatePPPoEUserStatus(userId, newStatus);
        } catch (error) {
            console.error("Failed to update user status:", error);
            setUsers(currentUsers => currentUsers.map(user => user.id === userId ? { ...user, status: currentStatus } : user));
            toast.error('Failed to update status. Please try again.');
        }
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedUserIds(new Set(filteredUsers.map(u => u.id)));
        } else {
            setSelectedUserIds(new Set());
        }
    };

    const handleSelectOne = (userId: number) => {
        const newSelection = new Set(selectedUserIds);
        if (newSelection.has(userId)) {
            newSelection.delete(userId);
        } else {
            newSelection.add(userId);
        }
        setSelectedUserIds(newSelection);
    };

    const handleDeleteSelected = async () => {
        if (window.confirm(`Are you sure you want to delete ${selectedUserIds.size} selected user(s)?`)) {
            try {
                await deletePPPoEUsers(Array.from(selectedUserIds));
                setUsers(currentUsers => currentUsers.filter(user => !selectedUserIds.has(user.id)));
                setSelectedUserIds(new Set());
                toast.success(`${selectedUserIds.size} user(s) deleted successfully.`);
            } catch (error) {
                console.error("Failed to delete selected users:", error);
                toast.error('Failed to delete users. Please try again.');
            }
        }
    };
    
    const handleOpenAddModal = () => {
        setEditingUser(null);
        setIsUserModalOpen(true);
    };

    const handleOpenEditModal = (user: PPPoEUser) => {
        setEditingUser(user);
        setIsUserModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsUserModalOpen(false);
        setEditingUser(null);
    };

    const handleSaveUser = async (userData: Omit<PPPoEUser, 'id' | 'lastLoggedIn' | 'status'>) => {
        try {
            const action = editingUser ? 'updated' : 'added';
            if (editingUser) {
                await updatePPPoEUser(editingUser.id, userData);
            } else {
                await addPPPoEUser(userData);
            }
            await fetchUsers();
            handleCloseModal();
            toast.success(`User ${userData.username} ${action} successfully.`);
        } catch (error) {
            console.error("Failed to save user:", error);
            toast.error('Failed to save user. Please try again.');
        }
    };

    const onlineCount = useMemo(() => filteredUsers.filter(u => u.status === 'Online').length, [filteredUsers]);
    const offlineCount = filteredUsers.length - onlineCount;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                 <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                           <SearchIcon className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            placeholder="Search by username..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-300"
                        />
                    </div>
                    <div className="relative w-full sm:w-auto">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <FilterIcon className="h-5 w-5 text-gray-400" />
                        </span>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Online' | 'Offline')}
                            className="w-full sm:w-48 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none dark:bg-slate-700 dark:border-slate-600 dark:text-gray-300"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Online">Online</option>
                            <option value="Offline">Offline</option>
                        </select>
                    </div>
                </div>
                <button 
                    onClick={handleOpenAddModal}
                    className="w-full sm:w-auto bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 flex-shrink-0"
                >
                    <PlusIcon className="h-5 w-5" />
                    <span>Add PPPoE User</span>
                </button>
            </div>
            
            {selectedUserIds.size > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex flex-col sm:flex-row justify-between items-center gap-3 dark:bg-blue-900/30 dark:border-blue-800">
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-300">{selectedUserIds.size} user(s) selected</p>
                    <button
                        onClick={handleDeleteSelected}
                        className="text-sm bg-red-500 text-white font-semibold py-1.5 px-3 rounded-md hover:bg-red-600 flex items-center"
                    >
                        <DeleteIcon className="h-4 w-4 mr-2" /> Delete Selected
                    </button>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm dark:bg-slate-800">
                {loading ? (
                    <div className="flex justify-center items-center py-16">
                        <Spinner size="lg" />
                    </div>
                ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-slate-600 dark:border-slate-500"
                                        checked={filteredUsers.length > 0 && selectedUserIds.size === filteredUsers.length}
                                        ref={el => { if (el) { el.indeterminate = selectedUserIds.size > 0 && selectedUserIds.size < filteredUsers.length; }}}
                                        onChange={handleSelectAll}
                                        disabled={filteredUsers.length === 0}
                                    />
                                </th>
                                {['Username', 'Service', 'Profile', 'Caller ID', 'Status', 'Last Logged In', 'Actions'].map(h => (
                                    <th key={h} scope="col" className="px-6 py-3">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map(user => (
                                <tr key={user.id} className={`border-b hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-700/50 ${selectedUserIds.has(user.id) ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-white dark:bg-slate-800'}`}>
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-slate-600 dark:border-slate-500"
                                            checked={selectedUserIds.has(user.id)}
                                            onChange={() => handleSelectOne(user.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-200">{user.username}</td>
                                    <td className="px-6 py-4"><span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 dark:bg-slate-700 dark:text-gray-300">{user.service}</span></td>
                                    <td className="px-6 py-4">{user.profile}</td>
                                    <td className="px-6 py-4 font-mono text-xs">{user.callerId}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-2">
                                            <ToggleSwitch 
                                                enabled={user.status === 'Online'} 
                                                onChange={() => handleStatusToggle(user.id, user.status)}
                                                size="sm"
                                            />
                                            <span className={`${user.status === 'Online' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                                                {user.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{user.lastLoggedIn}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <button onClick={() => handleOpenEditModal(user)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon className="h-5 w-5"/></button>
                                            <button onClick={() => handleDeleteSelected()} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><DeleteIcon className="h-5 w-5"/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}
                 <div className="p-4 flex justify-between items-center text-sm text-gray-600 border-t dark:text-gray-400 dark:border-slate-700">
                    <p>Showing {filteredUsers.length} of {users.length} PPPoE users</p>
                    <p>
                        <span className="font-medium text-green-600 dark:text-green-400">{onlineCount} online</span>, <span className="font-medium text-gray-500 dark:text-gray-400">{offlineCount} offline</span>
                    </p>
                </div>
            </div>
            
            <UserFormModal
                isOpen={isUserModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveUser}
                user={editingUser}
            />

        </div>
    );
};

export default PPPoEUsersPage;