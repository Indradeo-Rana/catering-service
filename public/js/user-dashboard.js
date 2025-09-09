// User Dashboard JavaScript - Flipkart Style
import { auth, db, app } from './firebase-config.js';
import { 
    getFirestore, 
    collection, 
    getDocs, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc, 
    getDoc,
    query, 
    where, 
    orderBy 
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { 
    getAuth, 
    onAuthStateChanged, 
    signOut 
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

// Global variables
let currentUser = null;
let allProducts = [];
let filteredProducts = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentCategory = 'all';

// DOM elements
const elements = {
    // Navigation
    profileBtn: document.getElementById('profileBtn'),
    profileDropdown: document.getElementById('profileDropdown'),
    cartBtn: document.getElementById('cartBtn'),
    cartCount: document.getElementById('cartCount'),
    sellerBtn: document.getElementById('sellerBtn'),
    
    // Search
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    
    // Categories and Products
    categoriesGrid: document.getElementById('categoriesGrid'),
    productsGrid: document.getElementById('productsGrid'),
    sectionTitle: document.getElementById('sectionTitle'),
    sortBy: document.getElementById('sortBy'),
    
    // Cart Sidebar
    cartSidebar: document.getElementById('cartSidebar'),
    closeCart: document.getElementById('closeCart'),
    cartItems: document.getElementById('cartItems'),
    cartTotal: document.getElementById('cartTotal'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    
    // Modals
    profileModal: document.getElementById('profileModal'),
    addressModal: document.getElementById('addressModal'),
    ordersModal: document.getElementById('ordersModal'),
    sellerModal: document.getElementById('sellerModal'),
    overlay: document.getElementById('overlay'),
    
    // Forms
    profileForm: document.getElementById('profileForm'),
    addressForm: document.getElementById('addressForm'),
    sellerForm: document.getElementById('sellerForm'),
    ordersList: document.getElementById('ordersList')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('[USER-DASHBOARD] DOM loaded, initializing user dashboard...');
    
    // Check authentication
    onAuthStateChanged(auth, async (user) => {
        console.log('[USER-DASHBOARD] Auth state changed:', user);
        if (user) {
            try {
                // Verify user role
                const userRef = doc(db, 'users', user.uid);
                const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', user.uid)));
                
                if (!userDoc.empty) {
                    const userData = userDoc.docs[0].data();
                    console.log('[USER-DASHBOARD] User data:', userData);
                    
                    if (userData.role === 'user') {
                        currentUser = user;
                        console.log('[USER-DASHBOARD] User authenticated with correct role:', user.email);
                        initializeDashboard();
                    } else {
                        console.log('[USER-DASHBOARD] User does not have user role, redirecting...');
                        if (userData.role === 'admin') {
                            window.location.href = '/public/admin/dashboard.html';
                        } else {
                            window.location.href = '/public/login.html';
                        }
                    }
                } else {
                    console.log('[USER-DASHBOARD] User data not found in database');
                    window.location.href = '/public/login.html';
                }
            } catch (error) {
                console.error('[USER-DASHBOARD] Error checking user role:', error);
                currentUser = user;
                console.log('[USER-DASHBOARD] Proceeding without role check:', user.email);
                initializeDashboard();
            }
        } else {
            console.log('[USER-DASHBOARD] No user authenticated, redirecting to login...');
            // Small delay to prevent redirect loops
            setTimeout(() => {
                window.location.href = '/public/login.html';
            }, 100);
        }
    });
    
    setupEventListeners();
    updateCartUI();
});

// Initialize dashboard
function initializeDashboard() {
    loadProducts();
    loadUserProfile();
}

// Setup event listeners
function setupEventListeners() {
    // Profile dropdown
    elements.profileBtn?.addEventListener('click', toggleProfileDropdown);
    
    // Cart
    elements.cartBtn?.addEventListener('click', toggleCart);
    elements.closeCart?.addEventListener('click', closeCart);
    elements.checkoutBtn?.addEventListener('click', handleCheckout);
    
    // Search
    elements.searchBtn?.addEventListener('click', handleSearch);
    elements.searchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Category selection
    elements.categoriesGrid?.addEventListener('click', handleCategoryClick);
    
    // Sorting
    elements.sortBy?.addEventListener('change', handleSort);
    
    // Modals
    elements.sellerBtn?.addEventListener('click', () => openModal('sellerModal'));
    setupModalEventListeners();
    
    // Dropdown actions
    document.addEventListener('click', handleDropdownActions);
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.profile-dropdown')) {
            elements.profileDropdown?.classList.remove('active');
        }
    });
    
    // Overlay click to close modals and cart
    elements.overlay?.addEventListener('click', () => {
        closeAllModals();
        closeCart();
    });
}

// Setup modal event listeners
function setupModalEventListeners() {
    // Close modal buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.getAttribute('data-modal');
            closeModal(modalId);
        });
    });
    
    // Form submissions
    elements.profileForm?.addEventListener('submit', handleProfileUpdate);
    elements.addressForm?.addEventListener('submit', handleAddressUpdate);
    elements.sellerForm?.addEventListener('submit', handleSellerApplication);
}

// Toggle profile dropdown
function toggleProfileDropdown() {
    elements.profileDropdown?.classList.toggle('active');
}

// Handle dropdown actions
function handleDropdownActions(e) {
    const action = e.target.getAttribute('data-action');
    if (!action) return;
    
    e.preventDefault();
    elements.profileDropdown?.classList.remove('active');
    
    switch(action) {
        case 'orders':
            openModal('ordersModal');
            loadUserOrders();
            break;
        case 'profile':
            openModal('profileModal');
            break;
        case 'address':
            openModal('addressModal');
            break;
        case 'logout':
            handleLogout();
            break;
    }
}

// Load products from Firebase
async function loadProducts() {
    try {
        showLoading(elements.productsGrid);
        
        const productsRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsRef);
        
        allProducts = [];
        querySnapshot.forEach((doc) => {
            allProducts.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        filteredProducts = [...allProducts];
        renderProducts();
        
    } catch (error) {
        console.error('Error loading products:', error);
        showError(elements.productsGrid, 'Failed to load products');
    }
}

// Render products
function renderProducts() {
    if (!elements.productsGrid) return;
    
    if (filteredProducts.length === 0) {
        elements.productsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
        return;
    }
    
    elements.productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <i class="fas fa-utensils"></i>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name || 'Unnamed Product'}</h3>
                <p class="product-description">${product.description || 'No description available'}</p>
                <div class="product-price">₹${product.price || 0}</div>
                <div class="product-actions">
                    <button class="btn-primary add-to-cart" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="btn-secondary">
                        <i class="fas fa-heart"></i> Wishlist
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-id');
            addToCart(productId);
        });
    });
}

// Handle category click
function handleCategoryClick(e) {
    const categoryCard = e.target.closest('.category-card');
    if (!categoryCard) return;
    
    // Remove active class from all categories
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Add active class to clicked category
    categoryCard.classList.add('active');
    
    const category = categoryCard.getAttribute('data-category');
    currentCategory = category;
    
    // Filter products
    if (category === 'all') {
        filteredProducts = [...allProducts];
        elements.sectionTitle.textContent = 'All Products';
    } else {
        filteredProducts = allProducts.filter(product => 
            product.category?.toLowerCase() === category.toLowerCase()
        );
        elements.sectionTitle.textContent = categoryCard.querySelector('h3').textContent;
    }
    
    renderProducts();
}

// Handle search
function handleSearch() {
    const searchTerm = elements.searchInput?.value.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.name?.toLowerCase().includes(searchTerm) ||
            product.description?.toLowerCase().includes(searchTerm) ||
            product.category?.toLowerCase().includes(searchTerm)
        );
    }
    
    elements.sectionTitle.textContent = searchTerm ? 
        `Search results for "${elements.searchInput.value}"` : 'All Products';
    
    renderProducts();
}

// Handle sorting
function handleSort() {
    const sortValue = elements.sortBy?.value;
    
    switch(sortValue) {
        case 'name':
            filteredProducts.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            break;
        case 'price-low':
            filteredProducts.sort((a, b) => (a.price || 0) - (b.price || 0));
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => (b.price || 0) - (a.price || 0));
            break;
        case 'rating':
            filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
    }
    
    renderProducts();
}

// Cart functionality
function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartUI();
    showNotification('Product added to cart!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    renderCartItems();
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        updateCartUI();
        renderCartItems();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    if (elements.cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        elements.cartCount.textContent = totalItems;
    }
    
    if (elements.cartTotal) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        elements.cartTotal.textContent = total.toFixed(2);
    }
}

function toggleCart() {
    elements.cartSidebar?.classList.add('active');
    elements.overlay?.classList.add('active');
    renderCartItems();
}

function closeCart() {
    elements.cartSidebar?.classList.remove('active');
    elements.overlay?.classList.remove('active');
}

function renderCartItems() {
    if (!elements.cartItems) return;
    
    if (cart.length === 0) {
        elements.cartItems.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some delicious items to get started!</p>
            </div>
        `;
        return;
    }
    
    elements.cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <i class="fas fa-utensils"></i>
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price}</div>
                <div class="quantity-controls">
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    <button class="qty-btn" onclick="removeFromCart('${item.id}')" style="margin-left: 12px; color: #ff6161;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Make functions global for onclick handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;

// Handle checkout
async function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    try {
        // Create order in Firebase
        const orderData = {
            userId: currentUser.uid,
            userEmail: currentUser.email,
            items: cart,
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            status: 'pending',
            createdAt: new Date(),
            orderNumber: generateOrderNumber()
        };
        
        await addDoc(collection(db, 'orders'), orderData);
        
        // Clear cart
        cart = [];
        saveCart();
        updateCartUI();
        closeCart();
        
        showNotification('Order placed successfully!', 'success');
        
    } catch (error) {
        console.error('Error placing order:', error);
        showNotification('Failed to place order. Please try again.', 'error');
    }
}

// Load user profile
async function loadUserProfile() {
    if (!currentUser) return;
    
    try {
        const userRef = collection(db, 'users');
        const q = query(userRef, where('email', '==', currentUser.email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data();
            
            // Fill profile form
            if (elements.profileForm) {
                document.getElementById('profileName').value = userData.name || '';
                document.getElementById('profileEmail').value = userData.email || '';
                document.getElementById('profilePhone').value = userData.phone || '';
            }
            
            // Fill address form
            if (elements.addressForm && userData.address) {
                document.getElementById('addressLine1').value = userData.address.line1 || '';
                document.getElementById('addressLine2').value = userData.address.line2 || '';
                document.getElementById('city').value = userData.address.city || '';
                document.getElementById('state').value = userData.address.state || '';
                document.getElementById('pincode').value = userData.address.pincode || '';
                document.getElementById('addressType').value = userData.address.type || 'home';
            }
        }
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

// Load user orders
async function loadUserOrders() {
    if (!currentUser) return;
    
    try {
        showLoading(elements.ordersList);
        
        const ordersRef = collection(db, 'orders');
        const q = query(
            ordersRef, 
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        
        const orders = [];
        querySnapshot.forEach((doc) => {
            orders.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        renderOrders(orders);
        
    } catch (error) {
        console.error('Error loading orders:', error);
        showError(elements.ordersList, 'Failed to load orders');
    }
}

// Render orders
function renderOrders(orders) {
    if (!elements.ordersList) return;
    
    if (orders.length === 0) {
        elements.ordersList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box"></i>
                <h3>No orders yet</h3>
                <p>Your order history will appear here</p>
            </div>
        `;
        return;
    }
    
    elements.ordersList.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <span class="order-id">Order #${order.orderNumber || order.id}</span>
                <span class="order-status ${order.status}">${order.status}</span>
            </div>
            <div class="order-date">
                ${order.createdAt ? new Date(order.createdAt.seconds * 1000).toLocaleDateString() : 'Unknown date'}
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item-row">
                        <span>${item.name} x ${item.quantity}</span>
                        <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">
                <strong>Total: ₹${order.total?.toFixed(2) || '0.00'}</strong>
            </div>
        </div>
    `).join('');
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        elements.overlay?.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        elements.overlay?.classList.remove('active');
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    elements.overlay?.classList.remove('active');
}

// Form handlers
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(e.target);
        const profileData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            updatedAt: new Date()
        };
        
        // Update user profile in Firebase
        const userRef = collection(db, 'users');
        const q = query(userRef, where('email', '==', currentUser.email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            await updateDoc(doc(db, 'users', userDoc.id), profileData);
        }
        
        closeModal('profileModal');
        showNotification('Profile updated successfully!', 'success');
        
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile', 'error');
    }
}

async function handleAddressUpdate(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(e.target);
        const addressData = {
            address: {
                line1: formData.get('address1'),
                line2: formData.get('address2'),
                city: formData.get('city'),
                state: formData.get('state'),
                pincode: formData.get('pincode'),
                type: formData.get('type')
            },
            updatedAt: new Date()
        };
        
        // Update user address in Firebase
        const userRef = collection(db, 'users');
        const q = query(userRef, where('email', '==', currentUser.email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            await updateDoc(doc(db, 'users', userDoc.id), addressData);
        }
        
        closeModal('addressModal');
        showNotification('Address updated successfully!', 'success');
        
    } catch (error) {
        console.error('Error updating address:', error);
        showNotification('Failed to update address', 'error');
    }
}

async function handleSellerApplication(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(e.target);
        const sellerData = {
            userId: currentUser.uid,
            userEmail: currentUser.email,
            businessName: formData.get('businessName'),
            businessType: formData.get('businessType'),
            businessAddress: formData.get('businessAddress'),
            gstNumber: formData.get('gstNumber'),
            status: 'pending',
            createdAt: new Date()
        };
        
        await addDoc(collection(db, 'sellerApplications'), sellerData);
        
        closeModal('sellerModal');
        showNotification('Seller application submitted successfully!', 'success');
        e.target.reset();
        
    } catch (error) {
        console.error('Error submitting seller application:', error);
        showNotification('Failed to submit application', 'error');
    }
}

// Handle logout
async function handleLogout() {
    try {
        await signOut(auth);
        localStorage.removeItem('cart');
        window.location.href = '/public/login.html';
    } catch (error) {
        console.error('Error signing out:', error);
        showNotification('Error signing out', 'error');
    }
}

// Utility functions
function generateOrderNumber() {
    return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

function showLoading(container) {
    if (container) {
        container.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <span>Loading...</span>
            </div>
        `;
    }
}

function showError(container, message) {
    if (container) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error</h3>
                <p>${message}</p>
            </div>
        `;
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
        color: white;
        padding: 12px 20px;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 8px;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}
