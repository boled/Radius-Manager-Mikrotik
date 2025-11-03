
import React, { useState, useEffect } from 'react';
import { TrendUpIcon, WifiIcon, UsersIcon, ServerIcon, ProtocolIcon } from '../components/Icons';
import { getVPNStats } from '../services/mikrotikAPI';
import Spinner from '../components/Spinner';

interface ProtocolStats {
    protocol: string;
    color: string;
    textColor: string;
    bgColor: string;
    stats: {
        sessions: number;
        users: number;
        avgTime: string;
        traffic: string;
        lastConnection: string;
    };
}

interface GeneralStat {
    title: string;
    value: string;
    subtitle: string;
}

const VPNStatsPage: React.FC = () => {
    const [vpnProtocolStats, setVpnProtocolStats] = useState<ProtocolStats[]>([]);
    const [generalStats, setGeneralStats] = useState<GeneralStat[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const { vpnProtocolStats, generalStats } = await getVPNStats();
                setVpnProtocolStats(vpnProtocolStats);
                setGeneralStats(generalStats);
            } catch (error) {
                console.error("Failed to fetch VPN stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const generalStatIcons = [
        { icon: <TrendUpIcon className="h-6 w-6 text-blue-600 dark:text-blue-400"/>, color: 'bg-blue-100 dark:bg-blue-900/50' },
        { icon: <WifiIcon className="h-6 w-6 text-green-600 dark:text-green-400"/>, color: 'bg-green-100 dark:bg-green-900/50' },
        { icon: <UsersIcon className="h-6 w-6 text-purple-600 dark:text-purple-400"/>, color: 'bg-purple-100 dark:bg-purple-900/50' },
        { icon: <ServerIcon className="h-6 w-6 text-orange-600 dark:text-orange-400"/>, color: 'bg-orange-100 dark:bg-orange-900/50' },
    ];
    
    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    return (
        <div className="space-y-6">
             <p className="text-gray-600 dark:text-gray-400">Performance metrics and usage statistics for last 30 days</p>
            {/* Protocol Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vpnProtocolStats.map(p => (
                    <div key={p.protocol} className={`${p.color} text-white p-6 rounded-xl shadow-lg flex flex-col justify-between`}>
                        <div className="flex justify-between items-start">
                            <h3 className="text-xl font-bold">{p.protocol}</h3>
                            <div className="bg-white/20 p-2 rounded-full">
                                <ProtocolIcon protocol={p.protocol} className="h-5 w-5" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-2 mt-4 text-sm">
                            <div>
                                <p className="opacity-80">Total Sessions</p>
                                <p className="font-bold text-lg">{p.stats.sessions}</p>
                            </div>
                            <div>
                                <p className="opacity-80">Avg Time</p>
                                <p className="font-bold text-lg">{p.stats.avgTime}</p>
                            </div>
                            <div>
                                <p className="opacity-80">Unique Users</p>
                                <p className="font-bold text-lg">{p.stats.users}</p>
                            </div>
                            <div>
                                <p className="opacity-80">Total Traffic</p>
                                <p className="font-bold text-lg">{p.stats.traffic}</p>
                            </div>
                        </div>
                        <div className="mt-6 border-t border-white/20 pt-3 text-xs">
                            <p>Last Connection: {p.stats.lastConnection}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* General Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {generalStats.map((stat, index) => (
                    <div key={stat.title} className="bg-white p-5 rounded-xl shadow-sm dark:bg-slate-800">
                        <div className="flex items-center">
                            <div className={`p-3 rounded-full mr-4 ${generalStatIcons[index].color}`}>
                                {generalStatIcons[index].icon}
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{stat.value}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">{stat.subtitle}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed Statistics Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-x-auto dark:bg-slate-800">
                <h3 className="p-5 font-bold text-gray-800 dark:text-gray-200">Detailed Statistics</h3>
                <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-slate-700 dark:text-gray-400">
                        <tr>
                            {['Protocol', 'Total Sessions', 'Unique Users', 'Total Traffic', 'Avg Session Time', 'Last Connection'].map(h => (
                                <th key={h} scope="col" className="px-6 py-3">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {vpnProtocolStats.map(p => (
                            <tr key={p.protocol} className="bg-white border-b hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700/50">
                                <td className="px-6 py-4 font-medium">
                                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${p.bgColor} ${p.textColor} dark:bg-opacity-20`}>{p.protocol}</span>
                                </td>
                                <td className="px-6 py-4">{p.stats.sessions}</td>
                                <td className="px-6 py-4">{p.stats.users}</td>
                                <td className="px-6 py-4">{p.stats.traffic}</td>
                                <td className="px-6 py-4">{p.stats.avgTime}</td>
                                <td className="px-6 py-4">{p.stats.lastConnection}</td>
                            </tr>
                        ))}
                         <tr className="bg-gray-50 font-bold text-gray-800 dark:bg-slate-700 dark:text-gray-200">
                            <td className="px-6 py-4">TOTAL</td>
                            <td className="px-6 py-4">17</td>
                            <td className="px-6 py-4"></td>
                            <td className="px-6 py-4">1.13 GB</td>
                            <td className="px-6 py-4"></td>
                            <td className="px-6 py-4"></td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default VPNStatsPage;