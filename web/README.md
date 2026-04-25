Early Warning System (EWS) Banjir — Kabupaten Malinau
=> Proyek ini merupakan prototipe Early Warning System (EWS) untuk pemantauan ketinggian air sungai di Kabupaten Malinau, Kalimantan Utara. Sistem ini bertujuan untuk membantu deteksi dini potensi banjir melalui data sensor water level yang dipantau secara berkala.

Tech Stack

- Frontend: Next.js (App Router)
- Styling: TailwindCSS
- Database: PostgreSQL (setup tersedia via Docker)
- Containerization: Docker & Docker Compose
- Charting: (mock / placeholder chart component)
- Backend: Node.js (struktur disiapkan, belum fully implemented)

Progress Implementation : Saat ini project telah berhasil mencapai tahap UI Dashboard Prototype.
Completed Features :

- Dashboard utama berhasil ditampilkan
- Layout 3 sensor (WL-001, WL-002, WL-003)
- UI card sensor dengan struktur status
- Basic chart section untuk visualisasi data
- Struktur project Next.js dan Docker Compose sudah disiapkan, namun Docker saat ini belum dapat berjalan karena tidak berhasil terhubung dengan WSL (Windows Subsystem for Linux), sehingga environment container belum bisa dijalankan.
- Project structure Next.js sudah terorganisir

Bagian yang belum selesai : Saat ini aplikasi masih berada pada tahap prototype UI (frontend), sehingga beberapa fitur inti belum berjalan secara penuh:

1.Data Ingestion
Belum ada proses import readings.json ke database
Belum tersedia API untuk menerima data sensor real-time.
2 Database Integration
PostgreSQL belum terhubung sepenuhnya dengan aplikasi
Data sensor masih menggunakan mock/static data 3. Sensor Status Logic
Perhitungan status (AMAN / SIAGA / WASPADA / AWAS) belum diimplementasikan 4. Grafik Real Data
Grafik belum menggunakan data 24 jam dari database 5. Real-time Update
Belum ada WebSocket / SSE untuk update otomatis 6. Notification System
Belum ada integrasi WhatsApp/SMS untuk alert 7. Sensor Monitoring (Offline Detection)
Belum ada deteksi sensor mati berdasarkan last timestamp

Rencana Pengembangan Lanjutan : Jika ada waktu tambahan, berikut prioritas pengembangan berikutnya:

1. Backend & Data Pipeline

- Implementasi API ingestion sensor data
- Setup PostgreSQL schema dan relasi tabel
- Import initial dataset (readings.json)

2. Business Logic System

- Implementasi threshold status sensor (AMAN–AWAS)
- Aggregasi data 24 jam per sensor untuk grafik

3. Real-time System

- Integrasi WebSocket / SSE
- Dashboard update otomatis tanpa refresh

4. Notification System

- Integrasi WhatsApp / SMS Gateway
- Trigger notifikasi saat status berubah atau sensor offline

5. Sensor Health Monitoring

- Deteksi sensor tidak aktif berdasarkan timestamp
- Tambahkan status OFFLINE pada dashboard

2 .Soal Analisa :
1.Dari Batch ke Realtime.
Di produksi nanti, sensor akan terus mengirim data via API setiap 1 menit (bukan file statis seperti di test ini). Komponen apa yang perlu ditambahkan ke arsitektur Anda? Apa yang bertugas mengambil data, menyimpan, dan memicu perubahan UI.
Jawab : Pada sistem produksi, data sensor tidak lagi berasal dari file statis (readings.json), tetapi dikirim secara real-time setiap 1 menit dari perangkat sensor.
\*Arsitektur tambahan yang diperlukan
a. API Ingestion Service (Backend Receiver)

- Endpoint: POST /api/readings
- Bertugas menerima data dari sensor setiap menit
- Validasi data (sensor_id, value, timestamp)
- Menyimpan ke PostgreSQL
  b. Database (PostgreSQL)
- Menyimpan semua data historis reading
- Index berdasarkan sensor_id + timestamp agar query cepat
  c. Background Worker / Stream Processor
  Bisa menggunakan:
- Node.js Worker
- BullMQ / Redis Queue
- atau cron-like job (untuk lightweight system)
  Tugasnya:
  *Menghitung status sensor (AMAN / SIAGA / WASPADA / AWAS)
  *Menyimpan status terbaru ke tabel sensor_status
  d. Real-time Communication Layer
  Untuk update dashboard tanpa refresh:
  -WebSocket (Socket.io) atau
- Server-Sent Events (SSE)
  Tugas:
- Mengirim update ketika data baru masuk
- Dashboard langsung update grafik & status
  Flow Data : Sensor -> API Ingestion -> Database -> Worker (status check) -> WebSocket -> Dashboard UI

2. Flow Notifikasi.
   Saat status sensor naik ke WASPADA atau AWAS, sistem harus mengirim notifikasi (misalnya WhatsApp atau SMS ke petugas BPBD). Jelaskan:

=> Kapan notifikasi dikirim? (tiap reading baru? tiap perubahan level? tiap periode tertentu?) Jawab : Notifikasi dikirim hanya saat terjadi perubahan status, bukan setiap reading.
Contoh:

- AMAN -> SIAGA -> kirim notifikasi
- SIAGA -> WASPADA -> kirim notifikasi
- WASPADA -> AWAS -> kirim notifikasi
- AWAS -> tetap AWAS -> tidak kirim ulang

=> Kalau nilai sensor naik-turun tipis di dekat threshold (misal: 199 -> 201 -> 199 -> 201) sehingga status bolak-balik, bagaimana mencegah notifikasi terkirim berulang-ulang? Jawab : Mencegah spam notifikasi (flapping problem). ika nilai naik turun di sekitar threshold: 199 -> 201 -> 199 -> 201
Solusi:

1. Hysteresis (paling penting)
   Gunakan margin buffer: Naik status hanya jika melewati threshold + buffer stabil, Turun status hanya jika turun cukup jauh.
   Contoh:

- WASPADA naik jika -> 230
- Turun ke SIAGA jika < 220 (bukan langsung 230)

2. Debounce / Cooldown Notification :

- Setelah notifikasi dikirim, beri cooldown (misalnya 10–15 menit)
- Tidak boleh kirim notifikasi status yang sama dalam periode itu

3. State Tracking
   Simpan status terakhir:
   sensor_status_last:

- sensor_id
- last_status
- last_notified_at

=> Komponen mana di arsitektur Anda yang bertanggung jawab? Jawab : Komponen yang bertanggung jawab :
Worker / Stream Processor

- Hitung status
- Bandingkan dengan status sebelumnya
  \*Trigger notifikasi jika berubah
  Notification Service
- Kirim WhatsApp / SMS (misalnya via Twilio / Fonnte / WA Gateway)

3. Sensor Mati.
   Kalau sebuah sensor tiba-tiba berhenti kirim data (hardware rusak, sinyal hilang, battery habis), sistem harus tetap sadar ada masalah — karena "tidak ada data" ≠ "aman". Jelaskan: Dalam sistem Early Warning System (EWS), kondisi tidak adanya data dari sensor bukan berarti aman, karena bisa jadi sensor sedang rusak, offline, atau kehilangan koneksi. Oleh karena itu sistem harus bisa mendeteksi kondisi ini secara otomatis.
1. Bagaimana aplikasi mendeteksi sensor yang mati?
   Aplikasi mendeteksi sensor mati dengan cara mengecek timestamp terakhir data yang masuk dari setiap sensor.

Cara kerjanya:
Setiap sensor menyimpan: last_reading_timestamp

- Sistem akan melakukan pengecekan berkala (misalnya setiap 1 menit atau 5 menit): Jika (waktu sekarang - last_reading_timestamp) > batas toleransi
  -> sensor dianggap OFFLINE / MATI

Contoh:

- Sensor WL-001 terakhir kirim data: 10:00
- Sekarang: 10:10
- Selisih: 10 menit
  Jika batas toleransi = 5 menit -> sensor dianggap mati

2. Apa yang ditampilkan di dashboard?
   Dashboard tidak hanya menampilkan status banjir (AMAN, SIAGA, WASPADA, AWAS), tetapi juga status koneksi sensor.

hijau, kuning, orange, merah + hitam Status tambahan :

hijau : AMAN
kuning :SIAGA
orange : WASPADA
merah : AWAS
hitam : OFFLINE (sensor mati)

Tampilan visual:

- Badge “OFFLINE” berwarna abu-abu/merah gelap
- Icon warning atau kabel putus, putus koneksi
- Card sensor di-dim / blur untuk menunjukkan tidak aktif
- Grafik dihentikan atau diberi tanda “data tidak tersedia”

3. Apakah memicu notifikasi tersendiri? YA, sensor mati harus memicu notifikasi khusus, karena ini adalah kondisi kritis dari sisi sistem (bukan hanya kondisi air).

Kapan notifikasi dikirim?

- Saat sensor berubah status dari ONLINE -> OFFLINE
- Jika sensor tetap OFFLINE dalam durasi tertentu (misalnya > 10–15 menit)

Contoh notifikasi: “Sensor WL-002 (Sungai Sesayap) tidak mengirim data selama 15 menit. Kemungkinan gangguan perangkat atau koneksi.”

Kesimpulan konsep

- Tidak ada data ≠ aman
- Sistem harus punya deteksi “keterlambatan data”
- Status sensor harus mencakup kondisi OFFLINE
- Harus ada alert khusus untuk kegagalan perangkat, bukan hanya kenaikan air
