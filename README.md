# Panel Manajemen RADIUS

Panel manajemen RADIUS yang modern, responsif, dan kaya fitur yang dirancang untuk mengelola pengguna PPPoE dan VPN dengan integrasi MikroTik. Termasuk dasbor untuk pemantauan, tabel manajemen pengguna, dan statistik terperinci.

## ✨ Fitur Utama

- **Dasbor Komprehensif:** Pantau total pengguna, pengguna online, login, sesi, dan penggunaan bandwidth (harian & bulanan) dalam sekejap.
- **Manajemen Pengguna VPN:** Lihat, cari, dan filter pengguna VPN berdasarkan protokol (L2TP, PPTP, SSTP, OpenVPN).
- **Statistik VPN:** Analitik terperinci dan laporan untuk setiap protokol VPN, termasuk sesi, pengguna unik, waktu rata-rata, dan total lalu lintas.
- **Riwayat Sesi:** Lacak riwayat sesi pengguna dengan informasi terperinci tentang waktu mulai/berhenti, durasi, dan penggunaan data.
- **Integrasi API MikroTik:** Halaman pengaturan khusus untuk mengonfigurasi dan menguji konektivitas API ke router MikroTik Anda.
- **Desain Responsif:** Antarmuka yang bersih dan dapat diakses di perangkat desktop maupun seluler.
- **Autentikasi:** Halaman login yang aman untuk melindungi akses ke panel.

## 🚀 Tumpukan Teknologi

- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS
- **Routing:** React Router
- **Ikon:** Font Awesome & Ikon SVG Kustom

---

## 🛠️ Panduan Integrasi Produksi API MikroTik

Aplikasi ini saat ini menggunakan data dummy yang disimulasikan di `src/services/mikrotikAPI.ts` untuk tujuan pengembangan. Untuk menggunakannya di lingkungan produksi, Anda perlu menghubungkannya ke API router MikroTik Anda yang sebenarnya.

Berikut adalah panduan langkah demi langkah untuk melakukan integrasi:

### Langkah 1: Persiapan di Router MikroTik

1.  **Aktifkan Layanan API:**
    - Masuk ke router MikroTik Anda (menggunakan WinBox atau SSH).
    - Buka **IP -> Services**.
    - Pastikan layanan `api` (port 8728) atau `api-ssl` (port 8729) diaktifkan. Menggunakan `api-ssl` sangat disarankan untuk keamanan.
    - Anda dapat membatasi akses ke layanan ini hanya untuk alamat IP server backend Anda untuk keamanan tambahan.

2.  **Buat Pengguna API Khusus:**
    - Buka **System -> Users**.
    - Buat grup pengguna baru (misalnya, `api-readonly`) dengan kebijakan yang hanya memberikan izin baca (`read`) yang diperlukan oleh panel (misalnya, `read`, `api`). Membatasi izin sangat penting untuk keamanan.
    - Buat pengguna baru dan tetapkan ke grup yang baru dibuat ini. Pengguna inilah yang akan Anda gunakan di pengaturan aplikasi.

### Langkah 2: Siapkan Server Perantara (Backend/Proxy) - **Sangat Disarankan**

Untuk alasan keamanan (menghindari masalah CORS dan mengekspos kredensial API Anda di sisi klien), **jangan** memanggil API MikroTik langsung dari aplikasi React. Sebagai gantinya, buat server backend sederhana yang bertindak sebagai perantara.

Aplikasi frontend Anda akan membuat permintaan ke backend Anda, dan backend Anda akan berkomunikasi dengan aman ke router MikroTik.

Berikut adalah contoh konseptual menggunakan Node.js, Express, dan pustaka `node-routeros`:

**Contoh `server.js` Backend:**
```javascript
const express = require('express');
const { RouterOSClient } = require('node-routeros');
const cors = require('cors');

const app = express();
app.use(cors()); // Konfigurasi CORS sesuai kebutuhan Anda di produksi
app.use(express.json());

app.post('/api/mikrotik/command', async (req, res) => {
    const { host, user, password, command, params } = req.body;

    if (!host || !user || !password || !command) {
        return res.status(400).json({ error: 'Missing required parameters' });
    }

    let client;
    try {
        client = new RouterOSClient({
            host,
            user,
            password,
            // port: 8729, // Gunakan jika menggunakan api-ssl
            // secure: true, // Gunakan jika menggunakan api-ssl
        });

        await client.connect();
        
        const response = await client.exec(command, params);
        
        res.json(response);

    } catch (err) {
        console.error('MikroTik API error:', err);
        res.status(500).json({ error: 'Failed to connect or execute command', details: err.message });
    } finally {
        if (client && client.connected) {
            client.close();
        }
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});
```

### Langkah 3: Modifikasi `services/mikrotikAPI.ts`

Sekarang, ubah fungsi di `services/mikrotikAPI.ts` untuk memanggil backend Anda alih-alih mengembalikan data dummy.

1.  **Hapus Data Dummy:** Hapus semua array data mock (`mockVpnUsers`, `mockSessionData`, dll.).
2.  **Ubah Fungsi Pengambilan Data:**

Berikut adalah contoh bagaimana mengubah fungsi `getVPNUsers`:

**Sebelum (dengan data dummy):**
```typescript
// src/services/mikrotikAPI.ts

export const getVPNUsers = async (): Promise<VPNUser[]> => {
    await delay(1000);
    return mockVpnUsers;
};
```

**Sesudah (dengan panggilan API nyata):**
```typescript
// src/services/mikrotikAPI.ts
import { VPNUser } from '../types';

const API_BASE_URL = 'http://localhost:3001'; // URL backend Anda

// Fungsi helper untuk memanggil backend proxy Anda
async function callMikrotikApi(command: string, params?: Record<string, any>[]) {
    // Ambil kredensial yang disimpan dari halaman Pengaturan
    const host = localStorage.getItem('mikrotik_host');
    const user = localStorage.getItem('mikrotik_username');
    const password = localStorage.getItem('mikrotik_password'); // Catatan: Menyimpan pass di localStorage tidak aman untuk produksi

    if (!host || !user) {
        throw new Error('MikroTik API credentials not configured.');
    }
    
    const response = await fetch(`${API_BASE_URL}/api/mikrotik/command`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            host,
            user,
            password,
            command,
            params,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'API request failed');
    }

    return response.json();
}


export const getVPNUsers = async (): Promise<VPNUser[]> => {
    // Perintah API MikroTik untuk mendapatkan rahasia ppp
    const response = await callMikrotikApi('/ppp/secret/print');

    // Ubah respons API menjadi format yang diharapkan oleh frontend
    // Ini hanyalah contoh konseptual. Anda perlu menyesuaikannya.
    return response.map((user: any, index: number): VPNUser => ({
        id: index + 1,
        username: user.name,
        lastLogin: user['last-logged-out'] || 'N/A',
        protocol: (user.service || 'any').toUpperCase() as any,
        profile: user.profile || 'default',
        ipAddress: user['remote-address'] || 'Dynamic',
        bandwidth: 'Unlimited', // Anda mungkin perlu mengambil ini dari sumber lain
        status: 'Offline', // Anda perlu memeriksa koneksi aktif untuk status ini
        sessions: 0, // Anda perlu menghitung sesi untuk ini
    }));
};

// ... ulangi proses yang sama untuk fungsi lain seperti getDashboardStats, getSessionHistory, dll.
```

### Catatan Keamanan Penting

Menyimpan kata sandi API di `localStorage` (seperti yang dilakukan contoh sederhana di `SettingsPage`) **tidak aman**. Untuk aplikasi produksi, pertimbangkan pendekatan yang lebih aman:

-   **Backend-Stored Credentials:** Simpan kredensial di sisi server (misalnya, dalam variabel lingkungan) dan minta frontend untuk mengautentikasi ke backend Anda, bukan langsung ke MikroTik.
-   **Token-Based Auth:** Gunakan token (misalnya, JWT) untuk mengelola sesi antara frontend dan backend Anda.

Dengan mengikuti langkah-langkah ini, Anda dapat berhasil mengintegrasikan Panel Manajemen RADIUS ini dengan lingkungan MikroTik produksi Anda.
