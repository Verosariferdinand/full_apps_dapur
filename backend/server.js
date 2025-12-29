const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');
const { verifyToken, verifyRole, SECRET_KEY } = require('./middleware');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',       
    database: 'dapur_mama_wiwit' 
});

db.connect((err) => {
    if (err) console.error('❌ GAGAL KONEK DATABASE:', err);
    else console.log('✅ BERHASIL KONEK KE DATABASE MYSQL!');
});

// --- 1. AUTH (LOGIN & LOGOUT) ---

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ message: "Akun tidak ditemukan" });
        
        const user = results[0];
        let isMatch = false;
        if(user.password.startsWith('$2')) {
             isMatch = await bcrypt.compare(password, user.password);
        } else {
             isMatch = (password === user.password);
        }
        
        if (!isMatch) return res.status(401).json({ message: "Password salah" });

        // Update jadi ONLINE
        db.query('UPDATE users SET is_online = 1, last_login = NOW() WHERE id = ?', [user.id]);

        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' });
        res.json({ message: "Login Berhasil", token, role: user.role, name: user.name });
    });
});

app.post('/api/logout', verifyToken, (req, res) => {
    const userId = req.user.id;
    // Update jadi OFFLINE
    db.query('UPDATE users SET is_online = 0 WHERE id = ?', [userId], (err) => {
        res.json({ message: "Logout sukses" });
    });
});

// --- 2. MENU / PRODUK (CRUD) ---

// Get All (Public)
app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products ORDER BY id DESC', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results); 
    });
});

// Add Product (Admin Only)
app.post('/api/products', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    const { name, description, price, image_url } = req.body;
    db.query('INSERT INTO products (name, description, price, image_url) VALUES (?, ?, ?, ?)', 
    [name, description, price, image_url], (err) => res.json({ message: 'Sukses' }));
});

// Edit Product (Admin Only)
app.put('/api/products/:id', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    const { name, description, price } = req.body;
    db.query('UPDATE products SET name = ?, description = ?, price = ? WHERE id = ?', 
    [name, description, price, req.params.id], (err) => res.json({ message: 'Update Sukses' }));
});

// Delete Product (Admin Only)
app.delete('/api/products/:id', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err) => res.json({ message: 'Hapus Sukses' }));
});

// --- 3. PESANAN (USER & ADMIN) ---

// Buat Pesanan (User)
app.post('/api/orders', verifyToken, (req, res) => {
    const userId = req.user.id; 
    const { customer_name, total_price, items } = req.body;

    if (!items || items.length === 0) return res.status(400).json({ message: "Keranjang kosong!" });

    const sqlOrder = 'INSERT INTO orders (customer_name, total_price, status, created_by) VALUES (?, ?, ?, ?)';
    db.query(sqlOrder, [customer_name, total_price, 'Pending', userId], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal membuat pesanan", error: err });

        const newOrderId = result.insertId;
        const orderItemsData = items.map(item => [newOrderId, item.product_id, item.qty, item.price]);
        const sqlItems = 'INSERT INTO order_items (order_id, product_id, qty, price) VALUES ?';
        
        db.query(sqlItems, [orderItemsData], (errItems) => {
            if (errItems) return res.status(500).json({ message: "Gagal simpan detail", error: errItems });
            res.json({ message: "Pesanan berhasil dibuat!" });
        });
    });
});

// Lihat Pesanan Sendiri (User) - tidak tampilkan yang sudah dihapus
app.get('/api/my-orders', verifyToken, (req, res) => {
    const userId = req.user.id;
    const query = `
        SELECT o.id AS order_id, o.customer_name, o.total_price, o.created_at, o.status, 
               p.name as product_name, oi.qty, oi.price as item_price 
        FROM orders o 
        JOIN order_items oi ON o.id = oi.order_id 
        JOIN products p ON oi.product_id = p.id 
        WHERE o.created_by = ? AND o.status != 'Deleted'
        ORDER BY o.created_at DESC`;
    
    db.query(query, [userId], (err, results) => {
        if (err) return res.status(500).json({message: "Error", error: err});
        const ordersMap = {};
        results.forEach(row => {
            if (!ordersMap[row.order_id]) {
                ordersMap[row.order_id] = { 
                    id: row.order_id, 
                    customer_name: row.customer_name, 
                    total_price: row.total_price, 
                    created_at: row.created_at, 
                    status: row.status, 
                    items: [] 
                };
            }
            ordersMap[row.order_id].items.push({ 
                product_name: row.product_name, 
                qty: row.qty, 
                price: row.item_price 
            });
        });
        res.json(Object.values(ordersMap));
    });
});

// Hapus Pesanan oleh User (Soft Delete - ubah status jadi "Deleted")
app.delete('/api/orders/:id', verifyToken, (req, res) => {
    const userId = req.user.id;
    const orderId = req.params.id;
    
    // Cek apakah pesanan ini milik user yang login
    db.query('SELECT * FROM orders WHERE id = ? AND created_by = ?', [orderId, userId], (err, results) => {
        if (err) return res.status(500).json({ message: "Error", error: err });
        if (results.length === 0) return res.status(403).json({ message: "Akses ditolak" });
        
        // Update status jadi "Deleted" (soft delete)
        db.query('UPDATE orders SET status = ? WHERE id = ?', ['Deleted', orderId], (errUpdate) => {
            if (errUpdate) return res.status(500).json({ message: "Gagal menghapus", error: errUpdate });
            res.json({ message: "Pesanan berhasil dihapus" });
        });
    });
});

// --- 4. ADMIN KHUSUS (SEMUA AKSES) ---

// Lihat SEMUA Pesanan (Admin) - Urut dari yang terbaru, termasuk yang Deleted
app.get('/api/admin/orders', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});

    const query = `
        SELECT o.id AS order_id, o.customer_name, o.total_price, o.created_at, o.status, 
               p.name as product_name, oi.qty, oi.price as item_price 
        FROM orders o 
        JOIN order_items oi ON o.id = oi.order_id 
        JOIN products p ON oi.product_id = p.id 
        ORDER BY o.created_at DESC`;
        
    db.query(query, (err, results) => {
        if (err) return res.status(500).send(err);
        const ordersMap = {};
        results.forEach(row => {
            if (!ordersMap[row.order_id]) {
                ordersMap[row.order_id] = { 
                    id: row.order_id, 
                    customer_name: row.customer_name, 
                    total_price: row.total_price, 
                    created_at: row.created_at, 
                    status: row.status, 
                    items: [] 
                };
            }
            ordersMap[row.order_id].items.push({ 
                product_name: row.product_name, 
                qty: row.qty, 
                price: row.item_price 
            });
        });
        res.json(Object.values(ordersMap));
    });
});

// Update Status Pesanan (Admin)
app.put('/api/admin/orders/:id', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    const { status } = req.body; 
    db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Status diperbarui" });
    });
});

// Hapus Pesanan PERMANEN (Admin Only)
app.delete('/api/admin/orders/:id', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    
    // Hapus order_items dulu (karena foreign key)
    db.query('DELETE FROM order_items WHERE order_id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: "Gagal menghapus", error: err });
        
        // Baru hapus orders
        db.query('DELETE FROM orders WHERE id = ?', [req.params.id], (errOrder) => {
            if (errOrder) return res.status(500).json({ message: "Gagal menghapus", error: errOrder });
            res.json({ message: "Pesanan dihapus permanen" });
        });
    });
});

// Manajemen User: Lihat User & Online Status (Admin)
app.get('/api/admin/users', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    db.query('SELECT id, name, email, role, is_online, last_login FROM users ORDER BY is_online DESC, name ASC', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Tambah User Baru (Admin Only)
app.post('/api/admin/users', verifyToken, async (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    
    const { name, email, password, role } = req.body;
    
    // Validasi input
    if (!name || !email || !password || !role) {
        return res.status(400).json({ message: "Semua field harus diisi" });
    }
    
    // Cek apakah email sudah terdaftar
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) return res.status(500).json({ message: "Error database", error: err });
        
        if (results.length > 0) {
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert user baru
        const query = 'INSERT INTO users (name, email, password, role, is_online) VALUES (?, ?, ?, ?, 0)';
        db.query(query, [name, email, hashedPassword, role], (errInsert) => {
            if (errInsert) return res.status(500).json({ message: "Gagal menambah user", error: errInsert });
            res.json({ message: "User berhasil ditambahkan" });
        });
    });
});

// Hapus User (Admin)
app.delete('/api/admin/users/:id', verifyToken, (req, res) => {
    if(req.user.role !== 'admin') return res.status(403).json({message: "Akses ditolak"});
    db.query('DELETE FROM users WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "User dihapus" });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 SERVER READY: http://localhost:${PORT}`);
});