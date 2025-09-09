// Menu functionality for loading products from Firebase
import { auth, db } from './firebase-config.js';
import { 
    collection, 
    getDocs, 
    orderBy, 
    query
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { 
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

// Global variables
let menuItems = [];
let currentUser = null;

// Load products from Firebase
async function loadProductsFromFirebase() {
    try {
        console.log('Loading products from Firebase...');
        const productsRef = collection(db, 'products');
        const q = query(productsRef, orderBy('name'));
        const querySnapshot = await getDocs(q);
        
        menuItems = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            console.log('Firebase product data:', data); // Debug each product
            menuItems.push({
                id: doc.id,
                name: data.name || 'Unnamed Product',
                category: mapCategory(data.category || 'main-courses'),
                price: data.price || 0,
                description: data.description || 'No description available',
                image: data.image || data.imageUrl || null // Check both image and imageUrl fields
            });
        });
        
        console.log('Loaded products:', menuItems);
        return menuItems;
    } catch (error) {
        console.error('Error loading products:', error);
        return [];
    }
}

// Map categories to match existing category buttons
function mapCategory(category) {
    const categoryMap = {
        'appetizers': 'appetizers',
        'starters': 'appetizers',
        'main-course': 'main-courses',
        'main-courses': 'main-courses',
        'breads': 'breads',
        'bread': 'breads',
        'rice': 'rice',
        'rice-dishes': 'rice',
        'curries': 'curries',
        'curry': 'curries',
        'side-dishes': 'curries',
        'snacks': 'snacks',
        'street-food': 'snacks',
        'desserts': 'desserts',
        'sweets': 'desserts',
        'beverages': 'beverages',
        'drinks': 'beverages',
        'pickles': 'pickles',
        'chutneys': 'pickles',
        'regional': 'regional',
        'specialties': 'regional'
    };
    
    return categoryMap[category.toLowerCase()] || 'main-courses';
}

// Enhanced render menu with add to cart functionality
function renderMenuWithCart(items) {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;
    
    menuGrid.innerHTML = '';
    
    if (items.length === 0) {
        menuGrid.innerHTML = `
            <div style="text-align: center; grid-column: 1 / -1; padding: 40px;">
                <i class="fas fa-utensils" style="font-size: 48px; color: #ddd; margin-bottom: 16px;"></i>
                <p style="color: #666; font-size: 18px;">No items found in this category.</p>
                <p style="color: #999; font-size: 14px;">Admin will add delicious items soon!</p>
            </div>
        `;
        return;
    }
    
    items.forEach(item => {
        console.log('Rendering item:', item); // Debug log
        
        // Create image HTML based on whether image exists
        let imageHTML = '';
        if (item.image && item.image.trim() !== '') {
            imageHTML = `
                <img src="${item.image}" 
                     alt="${item.name}" 
                     style="width: 100%; height: 100%; object-fit: cover;"
                     onload="console.log('Image loaded successfully for ${item.name}')"
                     onerror="console.log('Image failed for ${item.name}'); this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="placeholder-icon" style="display:none;">
                    <i class="fas fa-utensils"></i>
                </div>
            `;
        } else {
            imageHTML = `
                <div class="placeholder-icon">
                    <i class="fas fa-utensils"></i>
                </div>
            `;
        }
        
        menuGrid.innerHTML += `
            <div class="menu-item">
                <div class="menu-item-image">
                    ${imageHTML}
                </div>
                <div class="menu-item-content">
                    <h3>${item.name}</h3>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="menu-item-footer">
                        <span class="menu-item-price">₹${item.price}</span>
                        <button class="add-to-cart-btn" onclick="handleAddToCart('${item.id}', '${item.name.replace(/'/g, "\\'")}', ${item.price})">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// Add to cart functionality
function addToCart(productId, productName, productPrice) {
    if (!currentUser) {
        showLoginMessage();
        return;
    }
    
    // Get existing cart or create new one
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            quantity: 1
        });
    }
    
    // Save cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Show success notification
    showNotification(`${productName} added to cart!`, 'success');
    updateCartCounter();
}

// Show login message
function showLoginMessage() {
    if (confirm('Please login first to add items to cart. Would you like to login now?')) {
        window.location.href = '/public/login.html';
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Simple notification using alert for now
    alert(message);
}

// Update cart counter
function updateCartCounter() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Initialize menu functionality
async function initializeMenu() {
    console.log('Initializing menu...');
    
    // Check authentication state
    onAuthStateChanged(auth, (user) => {
        currentUser = user;
        updateCartCounter();
        console.log('Auth state changed:', user ? user.email : 'No user');
    });
    
    // Load products from Firebase
    const products = await loadProductsFromFirebase();
    
    if (products.length > 0) {
        renderMenuWithCart(products);
    } else {
        // Show fallback message if no products found
        const menuGrid = document.getElementById('menuGrid');
        if (menuGrid) {
            menuGrid.innerHTML = `
                <div style="text-align: center; grid-column: 1 / -1; padding: 40px;">
                    <i class="fas fa-utensils" style="font-size: 48px; color: #ddd; margin-bottom: 16px;"></i>
                    <p style="color: #666; font-size: 18px;">No menu items available yet.</p>
                    <p style="color: #999; font-size: 14px;">Our admin will add delicious items soon!</p>
                </div>
            `;
        }
    }
    
    // Setup category filtering
    const categoryBtns = document.querySelectorAll('.category-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const cat = this.getAttribute('data-category');
            if (cat === 'all') {
                renderMenuWithCart(menuItems);
            } else {
                const filteredItems = menuItems.filter(item => item.category === cat);
                renderMenuWithCart(filteredItems);
            }
        });
    });
}

// Make functions globally available
window.handleAddToCart = addToCart;

// Auto-initialize when loaded as module
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMenu);
} else {
    initializeMenu();
}

export { initializeMenu, addToCart, loadProductsFromFirebase };