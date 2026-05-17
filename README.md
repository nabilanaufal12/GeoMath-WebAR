# GeoMath AR 🧊✨

**GeoMath AR** adalah aplikasi Web berbasis *Augmented Reality* (WebAR) interaktif yang dirancang khusus untuk membantu siswa (SD/SMP/SMA) memahami konsep geometri bangun ruang dengan cara yang menyenangkan, visual, dan nyata.

Aplikasi ini menggunakan perpaduan **Vite**, **Three.js**, dan **GSAP** untuk menghadirkan visualisasi 3D yang mulus di browser, lengkap dengan fitur pemindaian QR Code untuk memicu pengalaman Augmented Reality.

---

## 🚀 Fitur Utama

- **Visualisasi 3D Interaktif:** Menampilkan 7 jenis bangun ruang (Kubus, Balok, Prisma Segitiga, Limas Segiempat, Kerucut, Tabung, Bola) dalam bentuk 3D yang bisa diputar dan di-*zoom*.
- **Animasi Jaring-jaring (Unfold):** Fitur interaktif untuk membuka bangun ruang menjadi jaring-jaring 2D untuk mempermudah pemahaman konsep luas permukaan.
- **Edukasi Bertahap (Step-by-step):** Saat animasi berjalan, aplikasi menampilkan narasi langkah demi langkah asal-usul rumus volume dan luas permukaan.
- **Mode AR dengan Scanner QR Code:** Integrasi kamera dan pembaca QR. Cukup scan marker yang dicetak, dan bangun 3D akan muncul seolah-olah ada di dunia nyata (overlay di atas kamera).
- **Desain UI Ramah Anak (Bright Claymorphism):** Antarmuka yang ceria, penuh warna pastel, dengan sudut membulat, bayangan empuk (bouncy), ikon SVG bersih (Phosphor Icons), dan font Nunito.
- **Responsif & Ringan:** Berjalan mulus di browser HP tanpa perlu instalasi aplikasi tambahan.

---

## 🛠️ Teknologi yang Digunakan

*   **Core Framework:** Vanilla JavaScript (ES6+), HTML5, CSS3
*   **Build Tool:** [Vite](https://vitejs.dev/) - Untuk *development server* yang cepat dan optimasi *build*.
*   **3D Rendering:** [Three.js](https://threejs.org/) - Menangani *scene*, *lighting*, *camera*, material, dan pembuatan geometri.
*   **Animasi:** [GSAP (GreenSock)](https://gsap.com/) - Untuk animasi rotasi jaring-jaring (*unfold/fold*) yang mulus.
*   **QR Code Scanner:** [html5-qrcode](https://scanapp.org/html5-qrcode-docs/) - Untuk mengakses kamera dan membaca QR Code.
*   **QR Code Generator:** [qrcode](https://www.npmjs.com/package/qrcode) - Untuk *generate* halaman cetak marker.
*   **Ikon UI:** [Phosphor Icons](https://phosphoricons.com/)

---

## 📂 Struktur Direktori (Arsitektur)

Proyek ini dibangun dengan prinsip modularitas tinggi untuk kemudahan pemeliharaan:

```text
GeoMathAR/
├── index.html                # Entry point aplikasi utama (Landing, Safety, Menu, AR UI)
├── print-markers.html        # Halaman khusus untuk mencetak QR code marker
├── package.json              # Konfigurasi dependensi NPM
├── vite.config.js            # Konfigurasi Vite (host: true untuk LAN testing)
├── src/
│   ├── css/                  # Sistem Styling (Claymorphism)
│   │   ├── main.css          # Variabel global, token warna, typography
│   │   ├── landing.css       # Style khusus landing page
│   │   ├── safety.css        # Style peringatan keamanan
│   │   ├── menu.css          # Grid bentuk (shape cards)
│   │   ├── ar-ui.css         # UI Viewfinder AR, scanner, overlay, toast
│   │   └── print-markers.css # Styling untuk versi cetak kertas
│   │
│   └── js/                   # Logika Aplikasi (Modular JS)
│       ├── main.js                 # Entry point JS, mengelola flow dan state (SPA routing)
│       ├── formula-data.js         # Database terpusat (Rumus, deskripsi, warna, animasi)
│       ├── scene-manager.js        # Setup Three.js (Scene, Camera, Light, Renderer, AR scene)
│       ├── ui-controller.js        # Fungsi manipulasi DOM (Ganti halaman, HUD, Panel)
│       ├── animation-controller.js # Logika GSAP untuk animasi jaring-jaring
│       ├── qr-scanner.js           # Wrapper html5-qrcode untuk logika kamera & validasi
│       ├── qr-generator.js         # Logika generate dataURL QR Code
│       ├── utils.js                # Fungsi utilitas bantuan
│       └── shapes/                 # Logika pembuatan geometri Three.js per bentuk
│           ├── index.js
│           ├── kubus.js
│           ├── balok.js
│           └── ... (prisma, limas, kerucut, tabung, bola)
```

---

## 💻 Cara Instalasi dan Menjalankan

### Persyaratan
- Node.js (versi 16 atau lebih baru)
- NPM (Node Package Manager)

### Langkah-langkah

1. **Clone/Download Repository ini.**
2. **Buka Terminal/Command Prompt** dan arahkan ke direktori proyek (`cd GeoMathAR`).
3. **Install Dependensi:**
   ```bash
   npm install
   ```
4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
5. Akses aplikasi melalui browser di URL yang diberikan (biasanya `http://localhost:5173`).

### Mengakses dari HP (Untuk Test Kamera AR)
Kamera browser (MediaDevices API) hanya mengizinkan akses dari konteks aman (**HTTPS**) atau `localhost`. 
Untuk mengujinya di HP via jaringan lokal (LAN/WiFi yang sama):
1. Pastikan HP dan Laptop terhubung ke WiFi yang sama.
2. Jalankan `npm run dev`. Vite akan menampilkan URL *Network* (misal: `http://192.168.1.5:5173/`).
3. Buka URL tersebut di browser HP (Chrome/Safari).
4. *(Catatan: Terkadang browser mobile akan memblokir kamera di HTTP non-localhost. Jika terjadi, Anda bisa menggunakan layanan tunneling seperti Ngrok atau Cloudflare Try).*

---

## 📱 Panduan Penggunaan Mode AR

1. Buka halaman `http://localhost:5173/print-markers.html` di komputer.
2. Klik tombol **Cetak Halaman Ini** (atau simpan sebagai PDF lalu cetak di kertas).
3. Gunting kotak-kotak QR Code tersebut.
4. Buka aplikasi GeoMath AR di HP Anda, masuk sampai ke halaman **Menu Utama**.
5. Pilih tombol tab **Mode AR**.
6. Ketuk salah satu bangun ruang (misal: Kubus).
7. Aplikasi akan meminta izin kamera. Izinkan.
8. Arahkan kamera ke kertas QR Code Kubus yang sudah Anda cetak.
9. *Voila!* Bangun ruang 3D akan muncul di layar. Anda bisa menyentuhnya untuk melihat jaring-jaringnya terbuka!

---

## 🎨 Design System (Bright Claymorphism)

UI aplikasi dirancang untuk anak-anak dengan panduan desain berikut:
- **Warna Background:** Putih bersih dan biru pastel (`#F8FAFC`).
- **Warna Aksen:** Warna-warni cerah (`#3B82F6` Biru, `#F97316` Oranye, `#10B981` Hijau, `#F43F5E` Merah Muda).
- **Tipografi:** *Nunito* (font membulat, tebal, mudah dibaca).
- **Kartu & Tombol:** Menggunakan efek *inner* border tebal putih, dipadu dengan drop shadow luar yang lebar dan memiliki *tint* warna, sehingga menciptakan efek seperti tombol "Clay" atau plastisin yang empuk dipencet.

---

*Dikembangkan untuk eksplorasi dan pendidikan geometri masa depan.* 🚀
