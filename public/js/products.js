//  admin side (add/ edit products, view orders, manage users)

import { db } from "../js/firebase-config.js";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// products.js
document.addEventListener('DOMContentLoaded', () => {
  // Check if we're on the products page
  const productsSection = document.getElementById('products');
  if (!productsSection) return;
  
  // DOM Elements
  const addProductBtn = document.getElementById('addProductBtn');
  const addProductForm = document.getElementById('addProductForm');
  const productsList = document.getElementById('productsList');
  const productSearch = document.getElementById('productSearch');
  const categoryFilter = document.getElementById('categoryFilter');
  
  // Firebase reference
  // db is already imported from firebase-config.js
  
  // Open add product modal
  if (addProductBtn) {
    addProductBtn.addEventListener('click', () => {
      window.adminUtils.openModal('addProductModal');
    });
  }
  
  // Add new product
  if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('productName').value.trim();
      const category = document.getElementById('productCategory').value;
      const price = parseFloat(document.getElementById('productPrice').value);
      const description = document.getElementById('productDescription').value.trim();
      const image = document.getElementById('productImage').value.trim();
      
      if (!name || !category || !price || !description) {
        alert('Please fill all required fields');
        return;
      }
      
      try {
        // Add product to Firestore
        await addDoc(collection(db, 'products'), {
          name,
          category,
          price,
          description,
          image: image || 'https://via.placeholder.com/300x200?text=Food+Item',
          status: 'active',
          createdAt: serverTimestamp()
        });
        
        alert('Product added successfully!');
        addProductForm.reset();
        window.adminUtils.closeModal('addProductModal');
        loadProducts(); // Reload the products list
      } catch (error) {
        console.error('Error adding product: ', error);
        alert('Error adding product. Please try again.');
      }
    });
  }
  
  // Load products from Firestore
  async function loadProducts() {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        productsList.innerHTML = '<tr><td colspan="6" class="text-center">No products found</td></tr>';
        return;
      }
      productsList.innerHTML = '';
      querySnapshot.forEach((doc) => {
        const product = doc.data();
        const productId = doc.id;
        
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>
            <img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
          </td>
          <td>${product.name}</td>
          <td>${getCategoryName(product.category)}</td>
          <td>₹${product.price}</td>
          <td>
            <span class="status-badge ${product.status === 'active' ? 'confirmed' : 'cancelled'}">
              ${product.status === 'active' ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button class="btn btn-primary btn-sm edit-product" data-id="${productId}">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-danger btn-sm delete-product" data-id="${productId}">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        `;
        
        productsList.appendChild(row);
      });
      
      // Add event listeners to action buttons
      const editButtons = document.querySelectorAll('.edit-product');
      const deleteButtons = document.querySelectorAll('.delete-product');
      
      editButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const productId = e.currentTarget.getAttribute('data-id');
          editProduct(productId);
        });
      });
      
      deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const productId = e.currentTarget.getAttribute('data-id');
          deleteProduct(productId);
        });
      });
      
    } catch (error) {
      console.error('Error loading products: ', error);
      productsList.innerHTML = '<tr><td colspan="6" class="text-center">Error loading products</td></tr>';
    }
  }
  
  // Get category display name
  function getCategoryName(categoryKey) {
    const categories = {
      'starters': 'Starters/Snacks',
      'veg': 'Main Course (Veg)',
      'nonveg': 'Main Course (Non-Veg)',
      'breads': 'Breads & Rice',
      'desserts': 'Desserts',
      'drinks': 'Drinks'
    };
    
    return categories[categoryKey] || categoryKey;
  }
  
  // Edit product
  async function editProduct(productId) {
    try {
      const doc = await db.collection('products').doc(productId).get();
      
      if (!doc.exists) {
        alert('Product not found');
        return;
      }
      
      const product = doc.data();
      
      // Fill the form with product data
      document.getElementById('productName').value = product.name;
      document.getElementById('productCategory').value = product.category;
      document.getElementById('productPrice').value = product.price;
      document.getElementById('productDescription').value = product.description;
      document.getElementById('productImage').value = product.image;
      
      // Change form to update mode
      addProductForm.setAttribute('data-edit-mode', 'true');
      addProductForm.setAttribute('data-product-id', productId);
      
      // Change modal title and button text
      document.querySelector('#addProductModal .modal-header h3').textContent = 'Edit Product';
      document.querySelector('#addProductModal button[type="submit"]').textContent = 'Update Product';
      
      window.adminUtils.openModal('addProductModal');
      
    } catch (error) {
      console.error('Error loading product for edit: ', error);
      alert('Error loading product details');
    }
  }
  
  // Delete product
  async function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await db.collection('products').doc(productId).delete();
        alert('Product deleted successfully');
        loadProducts(); // Reload the products list
      } catch (error) {
        console.error('Error deleting product: ', error);
        alert('Error deleting product');
      }
    }
  }
  
  // Update form submission for edit mode
  if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
      if (addProductForm.getAttribute('data-edit-mode') === 'true') {
        e.preventDefault();
        
        const productId = addProductForm.getAttribute('data-product-id');
        const name = document.getElementById('productName').value.trim();
        const category = document.getElementById('productCategory').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const description = document.getElementById('productDescription').value.trim();
        const image = document.getElementById('productImage').value.trim();
        
        if (!name || !category || !price || !description) {
          alert('Please fill all required fields');
          return;
        }
        
        try {
          await db.collection('products').doc(productId).update({
            name,
            category,
            price,
            description,
            image: image || 'https://via.placeholder.com/300x200?text=Food+Item',
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
          
          alert('Product updated successfully!');
          addProductForm.reset();
          addProductForm.removeAttribute('data-edit-mode');
          addProductForm.removeAttribute('data-product-id');
          
          // Reset modal title and button text
          document.querySelector('#addProductModal .modal-header h3').textContent = 'Add New Product';
          document.querySelector('#addProductModal button[type="submit"]').textContent = 'Add Product';
          
          window.adminUtils.closeModal('addProductModal');
          loadProducts(); // Reload the products list
        } catch (error) {
          console.error('Error updating product: ', error);
          alert('Error updating product. Please try again.');
        }
      }
    });
  }
  
  // Search and filter functionality
  if (productSearch) {
    productSearch.addEventListener('input', filterProducts);
  }
  
  if (categoryFilter) {
    categoryFilter.addEventListener('change', filterProducts);
  }
  
  function filterProducts() {
    const searchTerm = productSearch.value.toLowerCase();
    const categoryValue = categoryFilter.value;
    
    const rows = productsList.querySelectorAll('tr');
    
    rows.forEach(row => {
      const name = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
      const category = row.querySelector('td:nth-child(3)').textContent.toLowerCase();
      
      const nameMatch = name.includes(searchTerm);
      const categoryMatch = categoryValue === '' || category.includes(categoryValue);
      
      if (nameMatch && categoryMatch) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  }
  
  // Initial load
  loadProducts();
});