
import React, { useState, useEffect } from 'react';
import { 
    GlobeAltIcon, PaintBrushIcon, KeyIcon, BellIcon,
    SignalIcon, CheckCircleIcon, ExclamationCircleIcon 
} from '../components/Icons';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/ToastProvider';

interface FormInputProps {
    label: string;
    id: string;
    type?: string;
    value: string;
    placeholder?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const FormInput: React.FC<FormInputProps> = ({ label, id, type = "text", value, placeholder, onChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input
            type={type}
            id={id}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:text-white"
        />
    </div>
);

interface ToggleButtonProps {
    label: string;
    enabled: boolean;
    setEnabled: (enabled: boolean) => void;
}

const ToggleButton: React.FC<ToggleButtonProps> = ({ label, enabled, setEnabled }) => (
    <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <button
            type="button"
            className={`${
                enabled ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-600'
            } relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            onClick={() => setEnabled(!enabled)}
        >
            <span
                className={`${
                    enabled ? 'translate-x-6' : 'translate-x-1'
                } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
            />
        </button>
    </div>
);


interface SettingsCardProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}

const SettingsCard: React.FC<SettingsCardProps> = ({ title, subtitle, children }) => (
    <div className="divide-y divide-gray-200 dark:divide-slate-700">
        <div className="pb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{title}</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className="pt-6">
            {children}
        </div>
    </div>
);

const GeneralSettings = () => (
    <SettingsCard title="General Settings" subtitle="Update your site's general information.">
        <form className="space-y-6">
            <FormInput label="Site Name" id="site-name" value="RADIUS Management" />
            <div>
                <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Timezone</label>
                <select id="timezone" className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                    <option>UTC-8:00 Pacific Time (US & Canada)</option>
                    <option selected>UTC+7:00 Jakarta, Bangkok, Hanoi</option>
                    <option>UTC+1:00 Central European Time</option>
                </select>
            </div>
             <div className="flex justify-end">
                <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">Save Changes</button>
            </div>
        </form>
    </SettingsCard>
);

const AppearanceSettings = () => {
    const { theme, toggleTheme } = useTheme();
    
    const handleToggle = () => {
        toggleTheme();
    };

    return (
        <SettingsCard title="Appearance" subtitle="Customize the look and feel of your dashboard.">
            <form className="space-y-6">
                <ToggleButton 
                    label="Enable Dark Mode" 
                    enabled={theme === 'dark'} 
                    setEnabled={handleToggle}
                />
                 <div className="flex justify-end">
                    <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">Save Changes</button>
                </div>
            </form>
        </SettingsCard>
    );
};

const AuthenticationSettings = () => {
    const [is2faEnabled, setIs2faEnabled] = useState(true);
    return (
        <SettingsCard title="Authentication" subtitle="Manage security and session settings.">
             <form className="space-y-6">
                <FormInput label="Session Timeout (minutes)" id="session-timeout" type="number" value="60" />
                <ToggleButton label="Enable Two-Factor Authentication (2FA)" enabled={is2faEnabled} setEnabled={setIs2faEnabled} />
                 <div className="flex justify-end">
                    <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">Save Changes</button>
                </div>
            </form>
        </SettingsCard>
    );
};

const MikrotikSettings = () => {
    const [host, setHost] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'connected' | 'failed'>('idle');
    const toast = useToast();

    useEffect(() => {
        const savedHost = localStorage.getItem('mikrotik_host') || '192.168.88.1';
        const savedUsername = localStorage.getItem('mikrotik_username') || 'admin';
        setHost(savedHost);
        setUsername(savedUsername);
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem('mikrotik_host', host);
        localStorage.setItem('mikrotik_username', username);
        if (password) {
            localStorage.setItem('mikrotik_password', password);
        }
        toast.success('Settings saved successfully!');
        setConnectionStatus('idle');
    };

    const handleTestConnection = async () => {
        setConnectionStatus('testing');
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
        if (host && username) {
            setConnectionStatus('connected');
        } else {
            setConnectionStatus('failed');
        }
    };

    const ConnectionStatusIndicator = () => {
        switch (connectionStatus) {
            case 'testing':
                return (
                    <div className="flex items-center space-x-2 text-yellow-600 dark:text-yellow-400">
                        <SignalIcon className="h-5 w-5 animate-pulse" />
                        <span>Testing connection...</span>
                    </div>
                );
            case 'connected':
                return (
                    <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                        <CheckCircleIcon className="h-5 w-5" />
                        <span>Connection successful!</span>
                    </div>
                );
            case 'failed':
                return (
                    <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
                        <ExclamationCircleIcon className="h-5 w-5" />
                        <span>Connection failed. Check credentials.</span>
                    </div>
                );
            case 'idle':
            default:
                return (
                    <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                        <SignalIcon className="h-5 w-5" />
                        <span>Status: Idle. Save settings and test connection.</span>
                    </div>
                );
        }
    };

    return (
     <SettingsCard title="MikroTik API" subtitle="Configure connection settings for your MikroTik router.">
         <form className="space-y-6" onSubmit={handleSave}>
            <div className="bg-gray-50 p-4 rounded-lg border dark:bg-slate-700/50 dark:border-slate-700">
                <ConnectionStatusIndicator />
            </div>
            <FormInput label="API Host" id="api-host" value={host} onChange={e => setHost(e.target.value)} placeholder="e.g., 192.168.88.1"/>
            <FormInput label="API Username" id="api-username" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g., admin" />
            <FormInput label="API Password" id="api-password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter API password" />
             <div className="flex items-center justify-end space-x-3">
                <button 
                    type="button" 
                    onClick={handleTestConnection}
                    disabled={connectionStatus === 'testing'}
                    className="bg-white text-gray-700 font-bold py-2 px-4 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-600"
                >
                    <SignalIcon className="h-4 w-4 mr-2" />
                    {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
                </button>
                <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">Save Changes</button>
            </div>
        </form>
    </SettingsCard>
    );
};

const NotificationSettings = () => {
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [smsEnabled, setSmsEnabled] = useState(false);
    return(
        <SettingsCard title="Notifications" subtitle="Manage how you receive notifications.">
             <form className="space-y-6">
                <ToggleButton label="Email Notifications" enabled={emailEnabled} setEnabled={setEmailEnabled} />
                <ToggleButton label="SMS Notifications" enabled={smsEnabled} setEnabled={setSmsEnabled} />
                 <div className="flex justify-end">
                    <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">Save Changes</button>
                </div>
            </form>
        </SettingsCard>
    );
};


const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('general');

    const tabs = [
        { id: 'general', name: 'General', icon: <GlobeAltIcon className="h-5 w-5 mr-3" /> },
        { id: 'appearance', name: 'Appearance', icon: <PaintBrushIcon className="h-5 w-5 mr-3" /> },
        { id: 'authentication', name: 'Authentication', icon: <KeyIcon className="h-5 w-5 mr-3" /> },
        { id: 'mikrotik', name: 'MikroTik API', icon: <SignalIcon className="h-5 w-5 mr-3" /> },
        { id: 'notifications', name: 'Notifications', icon: <BellIcon className="h-5 w-5 mr-3" /> },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'general': return <GeneralSettings />;
            case 'appearance': return <AppearanceSettings />;
            case 'authentication': return <AuthenticationSettings />;
            case 'mikrotik': return <MikrotikSettings />;
            case 'notifications': return <NotificationSettings />;
            default: return null;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm dark:bg-slate-800">
            <div className="flex flex-col md:flex-row">
                <aside className="w-full md:w-1/4 lg:w-1/5 p-4 border-b md:border-b-0 md:border-r dark:border-slate-700">
                    <nav className="space-y-1">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-md text-left ${
                                    activeTab === tab.id
                                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400'
                                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-700'
                                }`}
                            >
                                {tab.icon}
                                <span>{tab.name}</span>
                            </button>
                        ))}
                    </nav>
                </aside>
                <main className="w-full p-6">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default SettingsPage;