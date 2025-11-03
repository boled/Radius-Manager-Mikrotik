
import React, { useState } from 'react';
import { 
    WifiIcon, ShieldCheckIcon, UsersIcon, MonitoringIcon, ServerIcon, VpnIcon
} from '../components/Icons';

interface LoginPageProps {
    onLogin: () => void;
}

const FeatureItem: React.FC<{ icon: React.ReactNode; text: string; isNew?: boolean }> = ({ icon, text, isNew }) => (
    <div className="flex items-center text-gray-300">
        {icon}
        <span className="ml-4">{text}</span>
        {isNew && <span className="ml-auto text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full">NEW</span>}
    </div>
);


const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you'd validate credentials here.
        if(username && password) {
            onLogin();
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
            {/* Left Panel */}
            <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-blue-600 to-indigo-800 p-12 text-white flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-white/10 rounded-full"></div>
                <div className="absolute bottom-20 -right-20 w-72 h-72 bg-white/10 rounded-full"></div>
                
                <div className="z-10">
                    <div className="flex items-center mb-8">
                        <div className="bg-white/20 p-3 rounded-xl mr-4">
                            <WifiIcon className="h-8 w-8 text-white"/>
                        </div>
                        <h1 className="text-4xl font-bold">RADIUS</h1>
                    </div>
                    <h2 className="text-3xl font-light mb-4">Management Panel</h2>
                    <p className="text-blue-200 max-w-md">
                        Powerful and secure authentication system for managing PPPoE and VPN users with MikroTik integration.
                    </p>
                    <p className="text-blue-200 max-w-md mt-2">
                        Now with TR-069/CWMP support for remote CPE device management 🚀
                    </p>
                </div>
                
                <div className="z-10 space-y-5">
                    <FeatureItem icon={<ShieldCheckIcon className="h-6 w-6 text-blue-300"/>} text="Secure RADIUS Authentication" />
                    <FeatureItem icon={<UsersIcon className="h-6 w-6 text-blue-300"/>} text="PPPoE & VPN User Management" />
                    <FeatureItem icon={<MonitoringIcon className="h-6 w-6 text-blue-300"/>} text="Real-time Monitoring & Analytics" />
                    <FeatureItem icon={<VpnIcon className="h-6 w-6 text-blue-300"/>} text="MikroTik Integration" />
                    <FeatureItem icon={<ServerIcon className="h-6 w-6 text-blue-300"/>} text="TR-069/CWMP CPE Management" isNew={true} />
                </div>
                
                <div className="z-10">
                    <div className="bg-white/10 p-6 rounded-xl">
                        <div className="flex items-start">
                            <div className="bg-yellow-400 text-yellow-900 p-2 rounded-full mr-4 mt-1">
                                ✨
                            </div>
                            <div>
                                <h3 className="font-bold">New Feature: TR-069 CPE Management</h3>
                                <p className="text-sm text-blue-200">Remote management for routers, ONTs & modems via CWMP protocol.</p>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-blue-300 mt-8">© 2025 RADIUS Management Panel</p>
                    <p className="text-xs text-blue-300">Powered by ✨ MikroTik, FreeRADIUS & GenieACS</p>
                </div>
            </div>

            {/* Right Panel */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-md">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">Welcome Back</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">Sign in to access your dashboard</p>
                    <div className="w-16 h-1 bg-blue-600 rounded-full mb-8"></div>
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center mb-2">
                                <i className="fas fa-user text-gray-400 mr-2"></i> Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center mb-2">
                                <i className="fas fa-lock text-gray-400 mr-2"></i> Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
                            Sign In <i className="fas fa-arrow-right ml-2"></i>
                        </button>
                    </form>
                    
                    <div className="mt-8">
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-4">Quick Access</p>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center dark:bg-slate-800 dark:border-blue-900">
                            <p className="text-gray-600 dark:text-gray-400">Default Credentials</p>
                            <p className="font-mono text-gray-800 dark:text-gray-200 my-1">
                                <span className="font-bold">admin</span> / <span className="font-bold">admin123</span>
                            </p>
                            <div className="flex items-center justify-center text-green-600 text-xs mt-2">
                                <i className="fas fa-check-circle mr-1"></i> Secure connection established
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400 space-x-6">
                        <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Help</a>
                        <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Docs</a>
                        <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Support</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;