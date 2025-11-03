
import React, { useState, useMemo, useEffect } from 'react';
import { SessionHistory } from '../types';
import { UsersIcon, CalendarIcon, FilterIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';
import { getSessionHistory } from '../services/mikrotikAPI';
import Spinner from '../components/Spinner';

const ITEMS_PER_PAGE = 10;

const SessionHistoryPage: React.FC = () => {
    const [sessions, setSessions] = useState<SessionHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [username, setUsername] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const data = await getSessionHistory();
                setSessions(data);
            } catch (error) {
                console.error("Failed to fetch session history:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredSessions = useMemo(() => {
        return sessions.filter(session => {
            const matchesUser = session.user.toLowerCase().includes(username.toLowerCase());
            // In a real app, you would parse and compare dates here.
            return matchesUser;
        });
    }, [username, fromDate, toDate, sessions]);
    
    const paginatedSessions = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredSessions.slice(startIndex, endIndex);
    }, [filteredSessions, currentPage]);

    const totalPages = Math.ceil(filteredSessions.length / ITEMS_PER_PAGE);

    const goToPage = (page: number) => {
        setCurrentPage(Math.max(1, Math.min(page, totalPages || 1)));
    };
    
    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [username, fromDate, toDate]);

    const handleClear = () => {
        setUsername('');
        setFromDate('');
        setToDate('');
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm dark:bg-slate-800">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="lg:col-span-1">
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                        <input
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Search by username..."
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                    </div>
                    <div>
                        <label htmlFor="from-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">From Date</label>
                        <div className="relative mt-1">
                             <input
                                type="text"
                                id="from-date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                placeholder="dd/mm/yyyy"
                                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <CalendarIcon className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                    </div>
                     <div>
                        <label htmlFor="to-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">To Date</label>
                        <div className="relative mt-1">
                             <input
                                type="text"
                                id="to-date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                placeholder="dd/mm/yyyy"
                                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <CalendarIcon className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                         <button className="w-full flex items-center justify-center bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                            <FilterIcon className="h-4 w-4 mr-2"/>
                            Filter
                        </button>
                        <button onClick={handleClear} className="w-full bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors dark:bg-slate-600 dark:text-gray-200 dark:hover:bg-slate-500">
                            Clear
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm dark:bg-slate-800">
                 <div className="p-5 flex justify-between items-center border-b dark:border-slate-700">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Session History</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total: {filteredSessions.length} sessions</p>
                </div>
                {loading ? (
                    <div className="flex justify-center items-center py-16">
                        <Spinner size="lg" />
                    </div>
                ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-400">
                                <tr>
                                    {['User', 'IP Address', 'Start Time', 'Stop Time', 'Duration', 'Download', 'Upload', 'Reason'].map(h => (
                                        <th key={h} scope="col" className="px-6 py-3 whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedSessions.map(session => (
                                    <tr key={session.id} className="bg-white border-b hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-200">
                                            <div className="flex items-center">
                                                <div className="bg-gray-200 rounded-full h-7 w-7 flex items-center justify-center mr-3 dark:bg-slate-600">
                                                    <UsersIcon className="h-4 w-4 text-gray-500 dark:text-gray-400"/>
                                                </div>
                                                <span>{session.user}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">{session.ipAddress}</td>
                                        <td className="px-6 py-4">{session.startTime}</td>
                                        <td className="px-6 py-4">
                                            {session.stopTime === 'Active' ? (
                                                 <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">Active</span>
                                            ) : session.stopTime}
                                        </td>
                                        <td className="px-6 py-4">{session.duration}</td>
                                        <td className="px-6 py-4">{session.download}</td>
                                        <td className="px-6 py-4">{session.upload}</td>
                                        <td className="px-6 py-4">{session.reason}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                         <div className="p-4 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-600 border-t dark:text-gray-400 dark:border-slate-700">
                            <p className="mb-2 sm:mb-0">
                                Showing <span className="font-medium dark:text-gray-200">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium dark:text-gray-200">{Math.min(currentPage * ITEMS_PER_PAGE, filteredSessions.length)}</span> of <span className="font-medium dark:text-gray-200">{filteredSessions.length}</span> results
                            </p>
                            <div className="flex items-center space-x-1">
                                <button
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:hover:bg-slate-700"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeftIcon className="h-5 w-5" />
                                </button>
                                <span className="px-2">Page {currentPage} of {totalPages}</span>
                                <button
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:hover:bg-slate-700"
                                    aria-label="Next page"
                                >
                                    <ChevronRightIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </>
                )}
            </div>
        </div>
    );
};

export default SessionHistoryPage;