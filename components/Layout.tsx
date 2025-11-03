
import React, { useState, Fragment, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
    DashboardIcon, UsersIcon, WifiIcon, ChartBarIcon, ServerIcon, CogIcon, 
    LogoutIcon, VpnIcon, ChevronDownIcon, ChevronUpIcon, MenuIcon, XIcon,
    MonitoringIcon
} from './Icons';

interface LayoutProps {
    children: React.ReactNode;
    onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onLogout }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isVpnOpen, setIsVpnOpen] = useState(false);
    const [isMonitoringOpen, setIsMonitoringOpen] = useState(false);
    const [isTr069Open, setIsTr069Open] = useState(false);
    const location = useLocation();

    useEffect(() => {
        if (location.pathname.startsWith('/vpn')) {
            setIsVpnOpen(true);
        }
        if (location.pathname.startsWith('/monitoring')) {
            setIsMonitoringOpen(true);
        }
    }, [location.pathname]);

    const getPageTitle = () => {
        const path = location.pathname;
        const iconProps = { className: "h-6 w-6 text-gray-600 dark:text-gray-400" };
        if (path === '/') return { title: 'Dashboard', subtitle: 'Overview & Statistics', icon: <DashboardIcon {...iconProps} /> };
        if (path.startsWith('/pppoe-users')) return { title: 'PPPoE Users', subtitle: 'Manage PPPoE users', icon: <UsersIcon {...iconProps} /> };
        if (path.startsWith('/vpn/users')) return { title: 'VPN Users Management', subtitle: 'Manage L2TP, PPTP, SSTP, and OpenVPN users', icon: <VpnIcon {...iconProps} /> };
        if (path.startsWith('/vpn/profiles')) return { title: 'VPN Profiles', subtitle: 'Manage VPN profiles', icon: <VpnIcon {...iconProps} /> };
        if (path.startsWith('/vpn/active')) return { title: 'Active VPN Users', subtitle: 'View active VPN connections', icon: <VpnIcon {...iconProps} /> };
        if (path.startsWith('/vpn/statistics')) return { title: 'VPN Statistics', subtitle: 'Analytics & Reports', icon: <ChartBarIcon {...iconProps} /> };
        if (path.startsWith('/monitoring/online-users')) return { title: 'Online Users', subtitle: 'View currently online users', icon: <MonitoringIcon {...iconProps} /> };
        if (path.startsWith('/monitoring/sessions')) return { title: 'Session History', subtitle: 'RADIUS Management Panel', icon: <MonitoringIcon {...iconProps} /> };
        if (path.startsWith('/monitoring/auth-logs')) return { title: 'Auth Logs', subtitle: 'View authentication logs', icon: <MonitoringIcon {...iconProps} /> };
        if (path.startsWith('/tr-069')) return { title: 'TR-069', subtitle: 'Manage CPE devices', icon: <ServerIcon {...iconProps} /> };
        if (path.startsWith('/admin-management')) return { title: 'Admin Management', subtitle: 'Manage application administrators', icon: <UsersIcon {...iconProps} /> };
        if (path.startsWith('/settings')) return { title: 'Settings', subtitle: 'Configure application preferences', icon: <CogIcon {...iconProps} /> };
        return { title: 'Dashboard', subtitle: 'Overview & Statistics', icon: <DashboardIcon {...iconProps} /> };
    };

    const { title, subtitle, icon } = getPageTitle();

    const navLinkClasses = "flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors";
    const activeNavLinkClasses = "bg-blue-600 text-white";
    const inactiveNavLinkClasses = "text-gray-300 hover:bg-gray-700 hover:text-white dark:text-gray-400 dark:hover:bg-slate-700";

    const sidebarContent = (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-center h-20 border-b border-gray-700 dark:border-slate-700">
                <div className="flex items-center text-white">
                    <div className="bg-blue-500 p-2 rounded-lg mr-3">
                        <WifiIcon className="h-6 w-6"/>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">RADIUS</h1>
                        <p className="text-xs text-gray-400">Management</p>
                    </div>
                </div>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
                <NavLink to="/" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>
                    <DashboardIcon className="h-5 w-5 mr-3" /> Dashboard
                </NavLink>
                <NavLink to="/pppoe-users" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>
                    <UsersIcon className="h-5 w-5 mr-3" /> PPPoE Users
                </NavLink>
                <div>
                    <button onClick={() => setIsVpnOpen(!isVpnOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg ${inactiveNavLinkClasses}`}>
                        <div className="flex items-center">
                            <VpnIcon className="h-5 w-5 mr-3" /> VPN
                        </div>
                        {isVpnOpen ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                    </button>
                    {isVpnOpen && (
                        <div className="mt-1 ml-4 space-y-1">
                            <NavLink to="/vpn/users" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>VPN Users</NavLink>
                            <NavLink to="/vpn/profiles" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Profiles</NavLink>
                            <NavLink to="/vpn/active" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Active</NavLink>
                            <NavLink to="/vpn/statistics" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Statistics</NavLink>
                        </div>
                    )}
                </div>
                 <div>
                    <button onClick={() => setIsMonitoringOpen(!isMonitoringOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg ${inactiveNavLinkClasses}`}>
                        <div className="flex items-center">
                            <MonitoringIcon className="h-5 w-5 mr-3" /> Monitoring
                        </div>
                        {isMonitoringOpen ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                    </button>
                    {isMonitoringOpen && (
                        <div className="mt-1 ml-4 space-y-1">
                             <NavLink to="/monitoring/online-users" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Online Users</NavLink>
                            <NavLink to="/monitoring/sessions" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Sessions</NavLink>
                            <NavLink to="/monitoring/auth-logs" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>Auth Logs</NavLink>
                        </div>
                    )}
                </div>
                <div>
                    <button onClick={() => setIsTr069Open(!isTr069Open)} className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg ${inactiveNavLinkClasses}`}>
                        <div className="flex items-center">
                            <ServerIcon className="h-5 w-5 mr-3" /> TR-069
                        </div>
                        {isTr069Open ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                    </button>
                </div>
                <NavLink to="/admin-management" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>
                    <UsersIcon className="h-5 w-5 mr-3" /> Admin Management
                </NavLink>
                <NavLink to="/settings" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}>
                    <CogIcon className="h-5 w-5 mr-3" /> Settings
                </NavLink>
            </nav>
            <div className="px-4 py-4 border-t border-gray-700 dark:border-slate-700">
                <div className="flex items-center mb-4">
                    <img className="h-10 w-10 rounded-full" src="https://picsum.photos/100" alt="User" />
                    <div className="ml-3">
                        <p className="text-sm font-medium text-white">admin</p>
                        <p className="text-xs text-gray-400">super-admin</p>
                    </div>
                </div>
                <button onClick={onLogout} className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-red-600 hover:text-white rounded-lg transition-colors">
                    <LogoutIcon className="h-5 w-5 mr-3" /> Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
             {/* Mobile Sidebar */}
            <div className={`fixed inset-0 z-30 transition-opacity bg-black bg-opacity-50 lg:hidden ${isSidebarOpen ? 'block' : 'hidden'}`} onClick={() => setIsSidebarOpen(false)}></div>
            <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 dark:bg-slate-900 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:w-64`}>
                {sidebarContent}
            </div>
            
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center justify-between p-4 bg-white border-b dark:bg-slate-800 dark:border-slate-700">
                    <div className="flex items-center">
                         <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-500 focus:outline-none lg:hidden mr-4 dark:text-gray-400">
                            {isSidebarOpen ? <XIcon className="h-6 w-6"/> : <MenuIcon className="h-6 w-6"/>}
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="bg-gray-100 p-2.5 rounded-lg dark:bg-slate-700">
                                {icon}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">{title}</h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg dark:bg-slate-700 dark:text-gray-300">
                        <i className="far fa-clock"></i>
                        <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
                    </div>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-6 dark:bg-gray-900">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;