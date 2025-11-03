
import React, { useState, useEffect } from 'react';
import { Role, Permission } from '../types';
import { getRoles, addRole, updateRole, deleteRole } from '../services/mikrotikAPI';
import Spinner from '../components/Spinner';
import { UsersIcon, EditIcon, DeleteIcon, PlusIcon, XIcon, ShieldCheckIcon } from '../components/Icons';

const ALL_PERMISSIONS: { id: Permission; description: string; category: string }[] = [
    { id: 'VIEW_DASHBOARD', description: 'View the main dashboard', category: 'Dashboard' },
    { id: 'MANAGE_VPN_USERS', description: 'Create, edit, and delete VPN users', category: 'VPN Management' },
    { id: 'VIEW_VPN_STATS', description: 'View VPN statistics page', category: 'VPN Management' },
    { id: 'VIEW_SESSION_HISTORY', description: 'View user session history', category: 'Monitoring' },
    { id: 'MANAGE_SETTINGS', description: 'Change application and API settings', category: 'System' },
    { id: 'MANAGE_ROLES', description: 'Create, edit, and delete admin roles', category: 'System' },
];

const AdminManagementPage: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRole, setCurrentRole] = useState<Role | null>(null);

    const [roleName, setRoleName] = useState('');
    const [selectedPermissions, setSelectedPermissions] = useState<Set<Permission>>(new Set());

    const fetchRoles = async () => {
        try {
            setLoading(true);
            const rolesData = await getRoles();
            setRoles(rolesData);
        } catch (error) {
            console.error("Failed to fetch roles:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    const openModalForNew = () => {
        setCurrentRole(null);
        setRoleName('');
        setSelectedPermissions(new Set());
        setIsModalOpen(true);
    };

    const openModalForEdit = (role: Role) => {
        setCurrentRole(role);
        setRoleName(role.name);
        setSelectedPermissions(new Set(role.permissions));
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentRole(null);
    };

    const handlePermissionChange = (permission: Permission) => {
        const newPermissions = new Set(selectedPermissions);
        if (newPermissions.has(permission)) {
            newPermissions.delete(permission);
        } else {
            newPermissions.add(permission);
        }
        setSelectedPermissions(newPermissions);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!roleName) return;

        const roleData = { name: roleName, permissions: Array.from(selectedPermissions) };

        try {
            if (currentRole) {
                await updateRole(currentRole.id, roleData);
            } else {
                await addRole(roleData);
            }
            await fetchRoles();
            closeModal();
        } catch (error) {
            console.error("Failed to save role:", error);
        }
    };

    const handleDelete = async (roleId: number) => {
        if (window.confirm('Are you sure you want to delete this role?')) {
            try {
                await deleteRole(roleId);
                await fetchRoles();
            } catch (error) {
                console.error('Failed to delete role:', error);
            }
        }
    };

    const permissionCategories = ALL_PERMISSIONS.reduce((acc, p) => {
        if (!acc[p.category]) acc[p.category] = [];
        acc[p.category].push(p);
        return acc;
    }, {} as Record<string, typeof ALL_PERMISSIONS>);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <p className="text-gray-600 dark:text-gray-400">Define user roles to control access to different parts of the panel.</p>
                <button
                    onClick={openModalForNew}
                    className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                    <PlusIcon className="h-5 w-5" />
                    <span>Add New Role</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-x-auto dark:bg-slate-800">
                {loading ? (
                    <div className="flex justify-center items-center py-16"><Spinner size="lg" /></div>
                ) : (
                    <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Role Name</th>
                                <th scope="col" className="px-6 py-3">Permissions</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {roles.map(role => (
                                <tr key={role.id} className="bg-white border-b hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-200">{role.name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {role.permissions.map(p => (
                                                <span key={p} className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full dark:bg-slate-700 dark:text-gray-300">{p.replace(/_/g, ' ').toLowerCase()}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <button onClick={() => openModalForEdit(role)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon className="h-5 w-5" /></button>
                                            <button onClick={() => handleDelete(role.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><DeleteIcon className="h-5 w-5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col dark:bg-slate-800">
                        <div className="flex justify-between items-center p-5 border-b dark:border-slate-700">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{currentRole ? 'Edit Role' : 'Add New Role'}</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                <XIcon className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto">
                            <div className="p-6 space-y-6">
                                <div>
                                    <label htmlFor="roleName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role Name</label>
                                    <input
                                        type="text"
                                        id="roleName"
                                        value={roleName}
                                        onChange={(e) => setRoleName(e.target.value)}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        placeholder="e.g., Operator"
                                        required
                                    />
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assign Permissions</h4>
                                    <div className="space-y-4">
                                        {Object.entries(permissionCategories).map(([category, permissions]) => (
                                            <div key={category} className="bg-gray-50 border rounded-lg p-4 dark:bg-slate-900/50 dark:border-slate-700">
                                                <h5 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">{category}</h5>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    {permissions.map(p => (
                                                        <label key={p.id} className="flex items-start space-x-3 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedPermissions.has(p.id)}
                                                                onChange={() => handlePermissionChange(p.id)}
                                                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5 dark:bg-slate-600 dark:border-slate-500"
                                                            />
                                                            <div>
                                                                <span className="font-medium text-gray-900 dark:text-gray-200">{p.id.replace(/_/g, ' ').toLowerCase()}</span>
                                                                <p className="text-xs text-gray-500 dark:text-gray-400">{p.description}</p>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="p-5 bg-gray-50 border-t flex justify-end space-x-3 dark:bg-slate-900 dark:border-slate-700">
                                <button type="button" onClick={closeModal} className="bg-white text-gray-700 font-bold py-2 px-4 rounded-lg border hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-600">
                                    Cancel
                                </button>
                                <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">
                                    {currentRole ? 'Save Changes' : 'Create Role'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminManagementPage;