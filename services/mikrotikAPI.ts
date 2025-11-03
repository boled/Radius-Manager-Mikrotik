
import { VPNUser, RecentOnlineUser, RecentAuthentication, SessionHistory, Role, Permission, PPPoEUser } from '../types';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- MOCK DATABASE ---
// This data would come from the MikroTik router API in a real application

let mockVpnUsers: VPNUser[] = [
    { id: 1, username: 'angky', lastLogin: '11/3/2025, 12:50:36 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.3', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
    { id: 2, username: 'arisk', lastLogin: '11/3/2025, 12:50:36 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.7', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
    { id: 3, username: 'Biji', lastLogin: '11/3/2025, 12:50:36 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.11', bandwidth: 'Unlimited', status: 'Online', sessions: 10 },
    { id: 4, username: 'dionipe', lastLogin: '11/3/2025, 1:14:48 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.2', bandwidth: 'Unlimited', status: 'Offline', sessions: 4 },
    { id: 5, username: 'dioripeaja', lastLogin: '11/3/2025, 12:51:27 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.6', bandwidth: 'Unlimited', status: 'Offline', sessions: 1 },
    { id: 6, username: 'edwin', lastLogin: '11/2/2025, 7:21:27 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.5', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
    { id: 7, username: 'ipe', lastLogin: '11/2/2025, 7:21:27 AM', protocol: 'L2TP', profile: 'l2tp-ipe-54', ipAddress: '192.168.42.4', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
    { id: 8, username: 'testuser', lastLogin: '11/2/2025, 6:18:29 PM', protocol: 'SSTP', profile: 'Not assigned', ipAddress: 'Dynamic', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
    { id: 9, username: 'vpnuser', lastLogin: '11/2/2025, 10:03:29 PM', protocol: 'OpenVPN', profile: 'Not assigned', ipAddress: 'Dynamic', bandwidth: 'Unlimited', status: 'Offline', sessions: 0 },
];
let nextVpnUserId = mockVpnUsers.length > 0 ? Math.max(...mockVpnUsers.map(u => u.id)) + 1 : 1;

let mockPppoeUsers: PPPoEUser[] = [
    { id: 1, username: 'user1@pppoe', service: 'pppoe', profile: 'profile1', callerId: 'auto', lastLoggedIn: '11/3/2025, 10:00:00 AM', status: 'Online' },
    { id: 2, username: 'user2@pppoe', service: 'pppoe', profile: 'profile2', callerId: '00:11:22:33:44:55', lastLoggedIn: '11/2/2025, 08:30:00 PM', status: 'Offline' },
    { id: 3, username: 'guest_user', service: 'pppoe', profile: 'profile1', callerId: 'auto', lastLoggedIn: '11/3/2025, 11:15:00 AM', status: 'Online' },
    { id: 4, username: 'power_user', service: 'pppoe', profile: 'profile3', callerId: 'auto', lastLoggedIn: '10/30/2025, 05:00:00 PM', status: 'Offline' },
    { id: 5, username: 'another.user', service: 'pppoe', profile: 'profile2', callerId: 'AA:BB:CC:DD:EE:FF', lastLoggedIn: '11/3/2025, 01:20:00 PM', status: 'Online' },
];
let nextPppoeUserId = mockPppoeUsers.length > 0 ? Math.max(...mockPppoeUsers.map(u => u.id)) + 1 : 1;


const mockSessionData: SessionHistory[] = [
    { id: 1, user: 'dionipeaja', ipAddress: '192.168.1.10', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 2, user: 'dionipe', ipAddress: '192.168.1.11', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 3, user: 'dionipe', ipAddress: '192.168.1.12', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 4, user: 'dionipe', ipAddress: '192.168.1.13', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 5, user: 'Biji', ipAddress: '192.168.1.14', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 6, user: 'dionipe', ipAddress: '192.168.1.15', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 7, user: 'Biji', ipAddress: '192.168.1.16', startTime: '02/11/2025 18:53:20', stopTime: '02/11/2025 19:53:20', duration: '1h', download: '120.5 MB', upload: '15.2 MB', reason: 'User-Request' },
    { id: 8, user: 'Biji', ipAddress: '192.168.1.17', startTime: '01/11/2025 12:00:00', stopTime: '01/11/2025 12:30:00', duration: '30m', download: '50.0 MB', upload: '5.0 MB', reason: 'Session-Timeout' },
    { id: 9, user: 'Biji', ipAddress: '192.168.1.18', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 10, user: 'Biji', ipAddress: '192.168.1.19', startTime: '02/11/2025 18:53:20', stopTime: 'Active', duration: '-', download: 'NaN MB', upload: 'NaN MB', reason: '-' },
    { id: 11, user: 'angky', ipAddress: '192.168.1.20', startTime: '03/11/2025 09:00:00', stopTime: '03/11/2025 10:00:00', duration: '1h', download: '250.0 MB', upload: '25.0 MB', reason: 'User-Request' },
    { id: 12, user: 'arisk', ipAddress: '192.168.1.21', startTime: '03/11/2025 10:30:00', stopTime: 'Active', duration: '-', download: '10.0 MB', upload: '1.0 MB', reason: '-' },
];

const recentOnlineUsers: RecentOnlineUser[] = [
    { user: 'dionipe-bz', ip: '172.16.218.200', duration: '0 min' },
    { user: 'test1', ip: '192.168.43.2', duration: '0 min' },
    { user: 'dionipe', ip: '172.16.218.200', duration: '5 min' },
    { user: 'anotheruser', ip: '10.0.0.5', duration: '12 min' },
];

const recentAuthentications: RecentAuthentication[] = [
    { user: 'dionipe-bz', status: 'Success', time: 'in 7 hours' },
    { user: 'dionipe-bz', status: 'Success', time: 'in 7 hours' },
    { user: 'edwin', status: 'Success', time: 'in 6 hours' },
    { user: 'testuser', status: 'Failed', time: 'in 5 hours' },
];

let mockRoles: Role[] = [
    {
        id: 1,
        name: 'Super Admin',
        permissions: ['VIEW_DASHBOARD', 'MANAGE_VPN_USERS', 'VIEW_VPN_STATS', 'VIEW_SESSION_HISTORY', 'MANAGE_SETTINGS', 'MANAGE_ROLES']
    },
    {
        id: 2,
        name: 'Operator',
        permissions: ['VIEW_DASHBOARD', 'MANAGE_VPN_USERS', 'VIEW_VPN_STATS', 'VIEW_SESSION_HISTORY']
    },
    {
        id: 3,
        name: 'Viewer',
        permissions: ['VIEW_DASHBOARD', 'VIEW_VPN_STATS', 'VIEW_SESSION_HISTORY']
    }
];
let nextRoleId = 4;


// --- API Functions ---

export const getDashboardStats = async () => {
    await delay(500);
    const onlineUsers = mockVpnUsers.filter(u => u.status === 'Online').length;
    return {
        totalUsers: mockVpnUsers.length + mockPppoeUsers.length,
        onlineUsers: onlineUsers + mockPppoeUsers.filter(u => u.status === 'Online').length,
        todaysLogins: 22,
        totalSessions: mockSessionData.length,
        bandwidthToday: { download: 0.05, upload: 0.69, total: 0.74, sessions: 22 },
        bandwidthMonth: { download: 0.27, upload: 1.14, total: 1.41 },
    };
};

export const getRecentOnlineUsers = async (): Promise<RecentOnlineUser[]> => {
    await delay(700);
    return recentOnlineUsers;
};

export const getRecentAuthentications = async (): Promise<RecentAuthentication[]> => {
    await delay(800);
    return recentAuthentications;
};

export const getVPNUsers = async (): Promise<VPNUser[]> => {
    await delay(1000);
    return [...mockVpnUsers]; // Return a copy to avoid direct mutation
};

export const addVPNUser = async (userData: Omit<VPNUser, 'id' | 'lastLogin' | 'status' | 'sessions'>): Promise<VPNUser> => {
    await delay(400);
    const newUser: VPNUser = {
        id: nextVpnUserId++,
        ...userData,
        lastLogin: 'Never',
        status: 'Offline',
        sessions: 0,
    };
    mockVpnUsers.unshift(newUser); // Add to the top of the list
    return newUser;
};

export const updateVPNUser = async (userId: number, userData: Partial<Omit<VPNUser, 'id'>>): Promise<VPNUser> => {
    await delay(400);
    const userIndex = mockVpnUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        throw new Error('User not found');
    }
    const updatedUser = { ...mockVpnUsers[userIndex], ...userData };
    // Don't update password if it's an empty string
    if (userData.password === '') {
        delete updatedUser.password;
    }
    mockVpnUsers[userIndex] = updatedUser;
    return updatedUser;
};


export const updateVPNUserStatus = async (userId: number, status: 'Online' | 'Offline'): Promise<VPNUser> => {
    await delay(300);
    const userIndex = mockVpnUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        throw new Error('User not found');
    }
    mockVpnUsers[userIndex].status = status;
    return { ...mockVpnUsers[userIndex] };
};

export const deleteVPNUsers = async (userIds: number[]): Promise<{ success: boolean }> => {
    await delay(500);
    const initialLength = mockVpnUsers.length;
    const usersToDelete = new Set(userIds);
    mockVpnUsers = mockVpnUsers.filter(user => !usersToDelete.has(user.id));
    if (mockVpnUsers.length === initialLength - userIds.length) {
        return { success: true };
    }
    throw new Error('Some users could not be deleted.');
};

export const updateVPNUsersProtocol = async (userIds: number[], protocol: VPNUser['protocol']): Promise<{ success: boolean }> => {
    await delay(500);
    const usersToUpdate = new Set(userIds);
    mockVpnUsers = mockVpnUsers.map(user => {
        if (usersToUpdate.has(user.id)) {
            return { ...user, protocol };
        }
        return user;
    });
    return { success: true };
};

export const getSessionHistory = async (): Promise<SessionHistory[]> => {
    await delay(1200);
    return mockSessionData;
};

export const getVPNStats = async () => {
    await delay(900);
    const vpnProtocolStats = [
         {
            protocol: 'L2TP',
            color: 'bg-green-500',
            textColor: 'text-green-800',
            bgColor: 'bg-green-100',
            stats: {
                sessions: 15,
                users: 3,
                avgTime: '11 min',
                traffic: '633.95 MB',
                lastConnection: '11/3/2025, 1:21:27 AM'
            }
        },
        {
            protocol: 'OVPN',
            color: 'bg-blue-500',
            textColor: 'text-blue-800',
            bgColor: 'bg-blue-100',
            stats: {
                sessions: 1,
                users: 1,
                avgTime: '15 min',
                traffic: '75 MB',
                lastConnection: '11/2/2025, 10:03:29 PM'
            }
        },
        {
            protocol: 'SSTP',
            color: 'bg-purple-600',
            textColor: 'text-purple-800',
            bgColor: 'bg-purple-100',
            stats: {
                sessions: 1,
                users: 1,
                avgTime: '120 min',
                traffic: '450 MB',
                lastConnection: '11/2/2025, 6:18:29 PM'
            }
        },
    ];

     const generalStats = [
        { title: 'Bandwidth Usage Today', value: '474.8 MB', subtitle: '12 sessions from 3 users' },
        { title: 'Active Now', value: '0', subtitle: 'Active connections' },
        { title: 'Total Sessions', value: '17', subtitle: 'Last 30 days' },
        { title: 'Total Traffic', value: '1.13 GB', subtitle: 'Last 30 days' },
    ];

    return { vpnProtocolStats, generalStats };
}

// --- Role Management API ---
export const getRoles = async (): Promise<Role[]> => {
    await delay(500);
    return [...mockRoles];
};

export const addRole = async (roleData: { name: string; permissions: Permission[] }): Promise<Role> => {
    await delay(300);
    const newRole: Role = {
        id: nextRoleId++,
        ...roleData,
    };
    mockRoles.push(newRole);
    return newRole;
};

export const updateRole = async (roleId: number, roleData: { name: string; permissions: Permission[] }): Promise<Role> => {
    await delay(300);
    const roleIndex = mockRoles.findIndex(r => r.id === roleId);
    if (roleIndex === -1) {
        throw new Error('Role not found');
    }
    mockRoles[roleIndex] = { ...mockRoles[roleIndex], ...roleData };
    return mockRoles[roleIndex];
};

export const deleteRole = async (roleId: number): Promise<{ success: boolean }> => {
    await delay(300);
    const initialLength = mockRoles.length;
    mockRoles = mockRoles.filter(r => r.id !== roleId);
    if (mockRoles.length === initialLength) {
         throw new Error('Role not found');
    }
    return { success: true };
};

// --- PPPoE User Management ---
export const getPPPoEUsers = async (): Promise<PPPoEUser[]> => {
    await delay(1000);
    return [...mockPppoeUsers];
};

export const addPPPoEUser = async (userData: Omit<PPPoEUser, 'id' | 'lastLoggedIn' | 'status'>): Promise<PPPoEUser> => {
    await delay(400);
    const newUser: PPPoEUser = {
        id: nextPppoeUserId++,
        ...userData,
        lastLoggedIn: 'Never',
        status: 'Offline',
    };
    mockPppoeUsers.unshift(newUser);
    return newUser;
};

export const updatePPPoEUser = async (userId: number, userData: Partial<Omit<PPPoEUser, 'id'>>): Promise<PPPoEUser> => {
    await delay(400);
    const userIndex = mockPppoeUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) throw new Error('User not found');
    const updatedUser = { ...mockPppoeUsers[userIndex], ...userData };
     if (userData.password === '') {
        delete updatedUser.password;
    }
    mockPppoeUsers[userIndex] = updatedUser;
    return updatedUser;
};

export const deletePPPoEUsers = async (userIds: number[]): Promise<{ success: boolean }> => {
    await delay(500);
    const usersToDelete = new Set(userIds);
    mockPppoeUsers = mockPppoeUsers.filter(user => !usersToDelete.has(user.id));
    return { success: true };
};

export const updatePPPoEUserStatus = async (userId: number, status: 'Online' | 'Offline'): Promise<PPPoEUser> => {
    await delay(300);
    const userIndex = mockPppoeUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) throw new Error('User not found');
    mockPppoeUsers[userIndex].status = status;
    return { ...mockPppoeUsers[userIndex] };
};
