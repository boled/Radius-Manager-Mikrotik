
export interface VPNUser {
    id: number;
    username: string;
    password?: string;
    lastLogin: string;
    protocol: 'L2TP' | 'PPTP' | 'SSTP' | 'OpenVPN';
    profile: string;
    ipAddress: string;
    bandwidth: string;
    status: 'Online' | 'Offline';
    sessions: number;
}

export interface PPPoEUser {
    id: number;
    username: string;
    password?: string;
    service: string;
    profile: string;
    callerId: string;
    lastLoggedIn: string;
    status: 'Online' | 'Offline';
}

export interface RecentOnlineUser {
    user: string;
    ip: string;
    duration: string;
}

export interface RecentAuthentication {
    user: string;
    status: 'Success' | 'Failed';
    time: string;
}

export interface SessionHistory {
  id: number;
  user: string;
  ipAddress: string;
  startTime: string;
  stopTime: 'Active' | string;
  duration: string;
  download: string;
  upload: string;
  reason: string;
}

export type Permission =
  | 'VIEW_DASHBOARD'
  | 'MANAGE_VPN_USERS'
  | 'VIEW_VPN_STATS'
  | 'VIEW_SESSION_HISTORY'
  | 'MANAGE_SETTINGS'
  | 'MANAGE_ROLES';

export interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}