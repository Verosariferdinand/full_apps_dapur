const bcrypt = require('bcryptjs');
// Ini akan mengubah "password123" menjadi kode rahasia yang benar
const hash = bcrypt.hashSync("password123", 10);
console.log("KODE RAHASIA ANDA ADALAH:");
console.log(hash);