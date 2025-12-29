# 🍳 Dapur Mama Wiwit (Fullstack Food Ordering App)

![Flutter](https://img.shields.io/badge/Flutter-%2302569B.svg?style=for-the-badge&logo=Flutter&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![MySQL](https://img.shields.io/badge/mysql-4479A1.svg?style=for-the-badge&logo=mysql&logoColor=white)

**Dapur Mama Wiwit** adalah aplikasi pemesanan makanan berbasis mobile (Flutter) yang terintegrasi dengan backend Node.js dan database MySQL. Aplikasi ini mendukung multi-role (Admin & User) dengan fitur manajemen pesanan real-time.

---

## ✨ Fitur Utama

### 👤 User (Pelanggan)
- **Autentikasi:** Login & Logout aman menggunakan JWT.
- **Katalog Menu:** Melihat daftar menu makanan & minuman.
- **Keranjang:** Menambahkan item dan kalkulasi harga otomatis.
- **Checkout:** Membuat pesanan baru ke sistem.
- **Riwayat Pesanan:** Melihat status pesanan (Pending, Proses, Selesai) dan menghapus riwayat (*Soft Delete*).

### 🛡️ Admin (Pengelola)
- **Dashboard:** Ringkasan operasional.
- **Manajemen Menu (CRUD):** Tambah, Edit, Hapus produk makanan.
- **Manajemen Pesanan:** Update status pesanan pelanggan.
- **Manajemen User:** Kelola data pengguna dan pantau status online/offline.

---

## 🛠️ Tech Stack

- **Frontend:** Flutter (Dart)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JSON Web Token (JWT) & BCrypt

---

## 🚀 Panduan Instalasi (Localhost)

Ikuti langkah ini untuk menjalankan project di komputer Anda.

### 1. Setup Database
1. Pastikan **XAMPP/MySQL** sudah berjalan.
2. Buat database baru bernama: `dapur_mama_wiwit`.
3. Import file `dapur_mama_wiwit.sql` ke dalam database tersebut.

### 2. Setup Backend (Server)
Buka terminal di folder backend/server:

Install dependencies
```bash
npm install express mysql2 bcryptjs jsonwebtoken body-parser cors
```
Jalankan server
```bash

node server.js
Server akan berjalan di http://localhost:30003. Setup Frontend (Flutter)Buka terminal di folder project Flutter:Bash# Get dependencies
flutter pub get
```

Jalankan aplikasi
```bash
flutter run
```
⚠️ Catatan Penting untuk Koneksi API
<br>
<p>Jika menggunakan Emulator Android, ganti URL di auth_service.dart menjadi http://10.0.2.2:3000/api.Jika menggunakan HP Fisik, ganti URL menjadi IP Laptop (contoh: http://192.168.1.XX:3000/api).🔌 Dokumentasi APIBerikut adalah endpoint utama yang tersedia di Backend:MethodEndpointDeskripsiAksesPOST/api/loginLogin User/AdminPublicGET/api/productsList MenuPublicPOST/api/ordersBuat PesananUserGET/api/my-ordersRiwayat PesananUserDELETE/api/orders/:idHapus Riwayat (Soft)UserPOST/api/productsTambah MenuAdminPUT/api/products/:idEdit MenuAdminDELETE/api/products/:idHapus MenuAdminGET/api/admin/ordersSemua PesananAdminGET/api/admin/usersList UserAdmin📸 Screenshots(Anda bisa menambahkan screenshot aplikasi di sini)🤝 KontribusiProject ini dibuat untuk tujuan pembelajaran dan pengembangan sistem pemesanan makanan sederhana. Silakan fork repo ini jika ingin mengembangkannya lebih lanjut.
</p>
---

<h1>Author</h1>
<ul>
  <li>Rizki Anas Alfahmi <b>221080200011</b></li>
  <li>Veros Ariferdinand <b>221080200022</b></li>
  <li>Muhammad Danil Haqewi <b>221080200051</b></li>
  <li>Adhika Pratama Hakim <b>221080200090</b></li>
</ul>
