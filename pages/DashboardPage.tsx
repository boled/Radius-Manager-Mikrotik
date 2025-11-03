
import React, { useState, useEffect } from 'react';
import { UsersIcon, WifiIcon, LoginIcon, TrendUpIcon, DownloadIcon, UploadIcon, ChartBarIcon } from '../components/Icons';
import { RecentOnlineUser, RecentAuthentication } from '../types';
import { getDashboardStats, getRecentOnlineUsers, getRecentAuthentications } from '../services/mikrotikAPI';
import Spinner from '../components/Spinner';

type DashboardStats = {
    totalUsers: number;
    onlineUsers: number;
    todaysLogins: number;
    totalSessions: number;
    bandwidthToday: { download: number; upload: number; total: number; sessions: number };
    bandwidthMonth: { download: number; upload: number; total: number };
};

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; color: string; darkColor: string; }> = ({ icon, title, value, color, darkColor }) => (
    <div className="bg-white p-5 rounded-xl shadow-sm flex items-center dark:bg-slate-800">
        <div className={`p-3 rounded-full mr-4 ${color} ${darkColor}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const QuickActionButton: React.FC<{ icon: React.ReactNode; text: string; color: string }> = ({ icon, text, color }) => (
    <button className={`flex items-center space-x-2 px-4 py-3 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow dark:bg-slate-800 hover:dark:bg-slate-700 ${color}`}>
        {icon}
        <span className="font-medium">{text}</span>
    </button>
);

const DashboardPage: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentOnlineUsers, setRecentOnlineUsers] = useState<RecentOnlineUser[]>([]);
    const [recentAuthentications, setRecentAuthentications] = useState<RecentAuthentication[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [statsData, onlineUsersData, authsData] = await Promise.all([
                    getDashboardStats(),
                    getRecentOnlineUsers(),
                    getRecentAuthentications()
                ]);
                setStats(statsData);
                setRecentOnlineUsers(onlineUsersData);
                setRecentAuthentications(authsData);
            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }
    
    if (!stats) {
        return <div className="text-center text-gray-500 dark:text-gray-400">Failed to load dashboard data.</div>;
    }

    const downloadTodayPercentage = stats.bandwidthToday.total > 0 ? (stats.bandwidthToday.download / stats.bandwidthToday.total) * 100 : 0;
    const uploadTodayPercentage = stats.bandwidthToday.total > 0 ? (stats.bandwidthToday.upload / stats.bandwidthToday.total) * 100 : 0;
    const downloadMonthPercentage = stats.bandwidthMonth.total > 0 ? (stats.bandwidthMonth.download / stats.bandwidthMonth.total) * 100 : 0;
    const uploadMonthPercentage = stats.bandwidthMonth.total > 0 ? (stats.bandwidthMonth.upload / stats.bandwidthMonth.total) * 100 : 0;

    return (
        <div className="space-y-6">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={<UsersIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />} title="Total Users" value={stats.totalUsers} color="bg-blue-100" darkColor="dark:bg-blue-900/50" />
                <StatCard icon={<WifiIcon className="h-6 w-6 text-green-600 dark:text-green-400" />} title="Online Users" value={stats.onlineUsers} color="bg-green-100" darkColor="dark:bg-green-900/50" />
                <StatCard icon={<LoginIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />} title="Today's Logins" value={stats.todaysLogins} color="bg-purple-100" darkColor="dark:bg-purple-900/50" />
                <StatCard icon={<TrendUpIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />} title="Total Sessions" value={stats.totalSessions} color="bg-orange-100" darkColor="dark:bg-orange-900/50" />
            </div>

            {/* Bandwidth Usage */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm space-y-4 dark:bg-slate-800">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 dark:text-gray-200">Bandwidth Usage Today</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center text-blue-600 dark:text-blue-400">
                                <DownloadIcon className="h-5 w-5 mr-2" />
                                <span className="text-sm font-medium">Download</span>
                            </div>
                            <span className="font-bold text-blue-600 dark:text-blue-400">{stats.bandwidthToday.download.toFixed(2)} GB</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${downloadTodayPercentage}%` }}></div>
                        </div>
                    </div>
                     <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center text-green-600 dark:text-green-400">
                                <UploadIcon className="h-5 w-5 mr-2" />
                                <span className="text-sm font-medium">Upload</span>
                            </div>
                            <span className="font-bold text-green-600 dark:text-green-400">{stats.bandwidthToday.upload.toFixed(2)} GB</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${uploadTodayPercentage}%` }}></div>
                        </div>
                    </div>
                    <div className="border-t pt-4 mt-4 flex justify-between items-center bg-gray-50 p-4 -m-5 mt-5 rounded-b-xl dark:bg-slate-800/50 dark:border-slate-700">
                        <div className="text-sm">
                            <p className="font-bold text-gray-800 dark:text-gray-200">Total</p>
                            <p className="text-gray-500 dark:text-gray-400">Sessions: {stats.bandwidthToday.sessions}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-lg font-bold text-gray-800 dark:text-gray-200">{stats.bandwidthToday.total.toFixed(2)} GB</p>
                           <p className="text-xs text-gray-500 dark:text-gray-400">Avg: {(stats.bandwidthToday.total / (stats.bandwidthToday.sessions || 1)).toFixed(2)} GB/session</p>
                        </div>
                    </div>
                </div>

                 <div className="bg-white p-5 rounded-xl shadow-sm space-y-4 dark:bg-slate-800">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 dark:text-gray-200">Bandwidth This Month</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center text-blue-600 dark:text-blue-400">
                                <DownloadIcon className="h-5 w-5 mr-2" />
                                <span className="text-sm font-medium">Download</span>
                            </div>
                            <span className="font-bold text-blue-600 dark:text-blue-400">{stats.bandwidthMonth.download.toFixed(2)} GB</span>
                        </div>
                         <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${downloadMonthPercentage}%` }}></div>
                        </div>
                    </div>
                     <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center text-green-600 dark:text-green-400">
                                <UploadIcon className="h-5 w-5 mr-2" />
                                <span className="text-sm font-medium">Upload</span>
                            </div>
                            <span className="font-bold text-green-600 dark:text-green-400">{stats.bandwidthMonth.upload.toFixed(2)} GB</span>
                        </div>
                         <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div className="bg-green-500 h-2 rounded-full" style={{ width: `${uploadMonthPercentage}%` }}></div>
                        </div>
                    </div>
                    <div className="border-t pt-4 mt-4 flex justify-between items-center bg-indigo-50 p-4 -m-5 mt-5 rounded-b-xl dark:bg-indigo-900/30 dark:border-slate-700">
                        <div className="text-sm">
                            <p className="font-bold text-indigo-800 dark:text-indigo-300">Total This Month</p>
                        </div>
                        <div className="text-right">
                           <p className="text-lg font-bold text-indigo-800 dark:text-indigo-300">{stats.bandwidthMonth.total.toFixed(2)} GB</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-4 rounded-xl shadow-sm dark:bg-slate-800">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 px-2">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <QuickActionButton icon={<UsersIcon className="h-5 w-5" />} text="Add User" color="text-blue-600 dark:text-blue-400" />
                    <QuickActionButton icon={<WifiIcon className="h-5 w-5" />} text="View Online" color="text-green-600 dark:text-green-400" />
                    <QuickActionButton icon={<UsersIcon className="h-5 w-5" />} text="Manage Users" color="text-purple-600 dark:text-purple-400" />
                    <QuickActionButton icon={<ChartBarIcon className="h-5 w-5" />} text="Statistics" color="text-orange-600 dark:text-orange-400" />
                </div>
            </div>


            {/* Recent Activity Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm dark:bg-slate-800">
                    <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Recent Online Users</h3>
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-300">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">IP</th>
                                <th scope="col" className="px-6 py-3">Duration</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOnlineUsers.map((item, index) => (
                                <tr key={index} className="bg-white border-b dark:bg-slate-800 dark:border-slate-700">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{item.user}</td>
                                    <td className="px-6 py-4">{item.ip}</td>
                                    <td className="px-6 py-4">{item.duration}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     <div className="text-right mt-4">
                        <a href="#" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">View all →</a>
                    </div>
                </div>
                 <div className="bg-white p-5 rounded-xl shadow-sm dark:bg-slate-800">
                    <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Recent Authentication</h3>
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-300">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentAuthentications.map((item, index) => (
                                <tr key={index} className="bg-white border-b dark:bg-slate-800 dark:border-slate-700">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{item.user}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${item.status === 'Success' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{item.time}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;