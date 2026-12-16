// 1. Data Dummy Katalog (Mahasiswa dapat menambah/mengubah data sesuai tema)
const products = [
    { id: 1, name: "Modul Algoritma & Struktur Data", category: "buku", price: 85000 },
    { id: 2, name: "Mechanical Keyboard 65%", category: "elektronik", price: 450000 },
    { id: 3, name: "Kaos Panitia TechFest 2026", category: "merchandise", price: 110000 },
    { id: 4, name: "Mouse Wireless Ergonomis", category: "elektronik", price: 175000 },
    { id: 5, name: "Buku Panduan JavaScript Modern", category: "buku", price: 120000 }
];

// Mengambil data keranjang dari localStorage atau inisialisasi array kosong
let cart = JSON.parse(localStorage.getItem("uts_cart")) || [];

// Helper: Format angka ke mata uang Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(angka);
}

// 2. Fungsi Render Produk ke Halaman Katalog (index.html)
function renderProducts(data) {
    const productList = document.getElementById("product-list");
    if (!productList) return;

    productList.innerHTML = "";

    if (data.length === 0) {
        productList.innerHTML = "<p>Produk tidak ditemukan.</p>";
        return;
    }

    data.forEach(item => {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
            <div>
                <small style="text-transform: uppercase; color: #64748b;">${item.category}</small>
                <h3>${item.name}</h3>
                <p><strong>${formatRupiah(item.price)}</strong></p>
            </div>
            <button class="btn-primary" onclick="addToCart(${item.id})">
                + Tambah ke Keranjang
            </button>
        `;
        productList.appendChild(card);
    });
}

// 3. Fungsi Tambah ke Keranjang & Simpan ke localStorage
function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) existingItem.qty += 1;
    else cart.push({ ...product, qty: 1 });
    localStorage.setItem("uts_cart", JSON.stringify(cart));
    updateCartBadge();
    alert(`${product.name} berhasil ditambahkan ke keranjang.`);
}

// 4. Fungsi Memperbarui Angka Keranjang di Navbar
function updateCartBadge() {
    const badge = document.getElementById("cart-count");
    if (badge) {
        badge.textContent = cart.reduce((total, item) => total + item.qty, 0);
    }
}

// 5. Event Listener untuk Pencarian & Filter Kategori (index.html)
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");

function filterProducts() {
    const keyword = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const filteredData = products.filter(item =>
        item.name.toLowerCase().includes(keyword) &&
        (category === "all" || item.category === category)
    );
    renderProducts(filteredData);
}

if (searchInput && categoryFilter) {
    searchInput.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
}

// 6. Fungsi Render Keranjang & Kalkulasi Harga di Halaman Pemesanan (pemesanan.html)
function renderCart() {
    const cartContainer = document.getElementById("cart-items-container");
    if (!cartContainer) return;

    cartContainer.innerHTML = "";
    if (cart.length === 0) {
        cartContainer.innerHTML = "<p>Keranjang masih kosong. Silakan pilih produk di halaman Katalog.</p>";
    }
    cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-item";
        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.name;
        const price = document.createElement("p");
        price.textContent = `${formatRupiah(item.price)} × ${item.qty} = ${formatRupiah(item.price * item.qty)}`;
        details.append(title, price);
        const controls = document.createElement("div");
        const actions = [
            ["−", `Kurangi ${item.name}`, () => changeQuantity(item.id, -1)],
            ["+", `Tambah ${item.name}`, () => changeQuantity(item.id, 1)],
            ["Hapus", `Hapus ${item.name}`, () => removeFromCart(item.id)]
        ];
        actions.forEach(([label, description, action]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn-primary";
            button.textContent = label;
            button.setAttribute("aria-label", description);
            button.addEventListener("click", action);
            controls.appendChild(button);
        });
        row.append(details, controls);
        cartContainer.appendChild(row);
    });
    const subtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const discount = subtotal >= 500000 ? subtotal * 0.1 : 0;
    document.getElementById("cart-subtotal").textContent = formatRupiah(subtotal);
    document.getElementById("cart-discount").textContent = formatRupiah(discount);
    document.getElementById("cart-total").textContent = formatRupiah(subtotal - discount);
}

function saveCart() {
    localStorage.setItem("uts_cart", JSON.stringify(cart));
    updateCartBadge();
    renderCart();
}

function changeQuantity(productId, change) {
    const item = cart.find(product => product.id === productId);
    if (!item) return;
    item.qty += change;
    cart = cart.filter(product => product.qty > 0);
    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

// 7. Validasi Form Checkout (pemesanan.html)
const checkoutForm = document.getElementById("checkout-form");
if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();
        
        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const address = document.getElementById("customer-address").value.trim();
        const errors = {
            name: name ? "" : "Nama lengkap wajib diisi.",
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Masukkan email dengan format yang valid.",
            phone: /^\d{10,}$/.test(phone) ? "" : "Nomor WhatsApp harus berupa angka minimal 10 digit.",
            address: address ? "" : "Alamat wajib diisi."
        };
        Object.entries(errors).forEach(([field, message]) => {
            document.getElementById(`error-${field}`).textContent = message;
            document.getElementById(`customer-${field}`).setAttribute("aria-invalid", String(Boolean(message)));
        });
        if (cart.length === 0) {
            alert("Keranjang belanja tidak boleh kosong.");
            return;
        }
        if (Object.values(errors).some(Boolean)) return;
        alert("Pesanan berhasil diproses. Terima kasih telah berbelanja!");
        cart = [];
        localStorage.removeItem("uts_cart");
        updateCartBadge();
        window.location.href = "index.html";
    });
}

// Inisialisasi awal saat halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
    renderProducts(products);
    renderCart();
    updateCartBadge();
});
