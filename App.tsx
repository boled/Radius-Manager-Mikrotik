
import React, { useState, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import VPNUsersPage from './pages/VPNUsersPage';
import VPNStatsPage from './pages/VPNStatsPage';
import LoginPage from './pages/LoginPage';
import PlaceholderPage from './pages/PlaceholderPage';
import SessionHistoryPage from './pages/SessionHistoryPage';
import SettingsPage from './pages/SettingsPage';
import AdminManagementPage from './pages/AdminManagementPage';
import PPPoEUsersPage from './pages/PPPoEUsersPage';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/ToastProvider';

const AppContent: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const handleLogin = useCallback(() => {
        setIsAuthenticated(true);
    }, []);

    const handleLogout = useCallback(() => {
        setIsAuthenticated(false);
    }, []);

    return (
        <HashRouter>
            <Routes>
                <Route path="/login" element={!isAuthenticated ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />} />
                <Route path="/*" element={isAuthenticated ? (
                    <Layout onLogout={handleLogout}>
                        <Routes>
                            <Route path="/" element={<DashboardPage />} />
                            <Route path="/vpn/users" element={<VPNUsersPage />} />
                            <Route path="/vpn/statistics" element={<VPNStatsPage />} />
                            <Route path="/pppoe-users" element={<PPPoEUsersPage />} />
                            <Route path="/vpn/profiles" element={<PlaceholderPage title="VPN Profiles" />} />
                            <Route path="/vpn/active" element={<PlaceholderPage title="Active VPN Users" />} />
                            
                            <Route path="/monitoring" element={<Navigate to="/monitoring/sessions" />} />
                            <Route path="/monitoring/sessions" element={<SessionHistoryPage />} />
                            <Route path="/monitoring/online-users" element={<PlaceholderPage title="Online Users" />} />
                            <Route path="/monitoring/auth-logs" element={<PlaceholderPage title="Auth Logs" />} />

                            <Route path="/tr-069" element={<PlaceholderPage title="TR-069" />} />
                            <Route path="/admin-management" element={<AdminManagementPage />} />
                            <Route path="/settings" element={<SettingsPage />} />
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </Layout>
                ) : <Navigate to="/login" />} />
            </Routes>
        </HashRouter>
    );
};


const App: React.FC = () => {
    return (
        <ThemeProvider>
            <ToastProvider>
                <AppContent />
            </ToastProvider>
        </ThemeProvider>
    );
};

export default App;