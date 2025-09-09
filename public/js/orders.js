import { db } from "../js/firebase-config.js";
import {
  collection,
  getDocs,
  query as firestoreQuery,
  orderBy,
  where,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {
  const ordersSection = document.getElementById('orders');
  if (!ordersSection) return;
  const ordersList = document.getElementById('ordersList');
  const orderSearch = document.getElementById('orderSearch');
  const statusFilters = document.querySelectorAll('.status-filter');
  const exportOrdersBtn = document.getElementById('exportOrdersBtn');

  async function loadOrders(statusFilter = '') {
    try {
      let q = firestoreQuery(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      if (statusFilter) {
        q = firestoreQuery(collection(db, 'orders'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
      }
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        ordersList.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
        return;
      }
      ordersList.innerHTML = '';
      querySnapshot.forEach((docSnap) => {
        const order = docSnap.data();
        const orderId = docSnap.id;
        
        // Format order date
        const orderDate = order.createdAt ? 
          order.createdAt.toDate().toLocaleDateString('en-IN') : 
          'N/A';
        
        // Calculate total items
        const totalItems = order.items ? 
          order.items.reduce((total, item) => total + item.quantity, 0) : 
          0;
        
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>#${orderId.substring(0, 8)}</td>
          <td>${order.customerName || 'N/A'}</td>
          <td>${orderDate}</td>
          <td>${totalItems} items</td>
          <td>₹${order.totalAmount || 0}</td>
          <td>
            <span class="status-badge ${order.status || 'pending'}">
              ${order.status ? orderStatusDisplay(order.status) : 'Pending'}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button class="btn btn-primary btn-sm view-order" data-id="${orderId}">
                <i class="fas fa-eye"></i> View
              </button>
              <select class="status-select" data-id="${orderId}">
                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
              </select>
            </div>
          </td>
        `;
        
        ordersList.appendChild(row);
      });
      
      // Add event listeners to view buttons
      const viewButtons = document.querySelectorAll('.view-order');
      viewButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const orderId = e.currentTarget.getAttribute('data-id');
          viewOrderDetails(orderId);
        });
      });
      
      // Add event listeners to status selectors
      const statusSelects = document.querySelectorAll('.status-select');
      statusSelects.forEach(select => {
        select.addEventListener('change', (e) => {
          const orderId = e.target.getAttribute('data-id');
          const newStatus = e.target.value;
          updateOrderStatus(orderId, newStatus);
        });
      });
      
    } catch (error) {
      console.error('Error loading orders: ', error);
      ordersList.innerHTML = '<tr><td colspan="7" class="text-center">Error loading orders</td></tr>';
    }
  }
  
  // Get order status display text
  function orderStatusDisplay(status) {
    const statusMap = {
      'pending': 'Pending',
      'confirmed': 'Confirmed',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    
    return statusMap[status] || status;
  }
  
  // View order details
  async function viewOrderDetails(orderId) {
    try {
      const docRef = doc(db, 'orders', orderId);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        alert('Order not found');
        return;
      }
      const order = docSnap.data();
      const orderDate = order.createdAt ?
        order.createdAt.toDate().toLocaleDateString('en-IN') :
        'N/A';
      
      // Build order items HTML
      let orderItemsHTML = '';
      if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
          orderItemsHTML += `
            <div class="order-item">
              <div class="item-name">${item.name} x${item.quantity}</div>
              <div class="item-price">₹${item.price * item.quantity}</div>
            </div>
          `;
        });
      } else {
        orderItemsHTML = '<p>No items in this order</p>';
      }
      
      // Build order details HTML
      const orderDetailsHTML = `
        <div class="order-details">
          <div class="detail-group">
            <h4>Order Information</h4>
            <p><strong>Order ID:</strong> #${orderId.substring(0, 8)}</p>
            <p><strong>Order Date:</strong> ${orderDate}</p>
            <p><strong>Status:</strong> <span class="status-badge ${order.status || 'pending'}">${orderStatusDisplay(order.status || 'pending')}</span></p>
            <p><strong>Total Amount:</strong> ₹${order.totalAmount || 0}</p>
          </div>
          
          <div class="detail-group">
            <h4>Customer Information</h4>
            <p><strong>Name:</strong> ${order.customerName || 'N/A'}</p>
            <p><strong>Email:</strong> ${order.customerEmail || 'N/A'}</p>
            <p><strong>Phone:</strong> ${order.customerPhone || 'N/A'}</p>
          </div>
          
          <div class="detail-group">
            <h4>Order Items</h4>
            ${orderItemsHTML}
          </div>
        </div>
      `;
      
      // Display in modal
      document.getElementById('orderDetailsContent').innerHTML = orderDetailsHTML;
      window.adminUtils.openModal('orderDetailsModal');
      
    } catch (error) {
      console.error('Error loading order details: ', error);
      alert('Error loading order details');
    }
  }
  
  // Update order status
  async function updateOrderStatus(orderId, newStatus) {
    try {
      const docRef = doc(db, 'orders', orderId);
      await updateDoc(docRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      const statusDisplay = orderStatusDisplay(newStatus);
      alert(`Order status updated to ${statusDisplay}`);
      loadOrders(getCurrentStatusFilter());
    } catch (error) {
      console.error('Error updating order status: ', error);
      alert('Error updating order status');
    }
  }
  
  // Get current status filter
  function getCurrentStatusFilter() {
    const activeFilter = document.querySelector('.status-filter.active');
    return activeFilter ? activeFilter.getAttribute('data-status') : '';
  }
  
  // Status filter functionality
  if (statusFilters) {
    statusFilters.forEach(filter => {
      filter.addEventListener('click', () => {
        // Update active filter
        statusFilters.forEach(f => f.classList.remove('active'));
        filter.classList.add('active');
        
        // Load orders with filter
        const status = filter.getAttribute('data-status');
        loadOrders(status);
      });
    });
  }
  
  // Search functionality
  if (orderSearch) {
    orderSearch.addEventListener('input', filterOrders);
  }
  
  function filterOrders() {
    const searchTerm = orderSearch.value.toLowerCase();
    
    const rows = ordersList.querySelectorAll('tr');
    
    rows.forEach(row => {
      const orderId = row.querySelector('td:nth-child(1)').textContent.toLowerCase();
      const customer = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
      
      if (orderId.includes(searchTerm) || customer.includes(searchTerm)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
  }
  
  // Export orders functionality
  if (exportOrdersBtn) {
    exportOrdersBtn.addEventListener('click', exportOrders);
  }
  
  function exportOrders() {
    // This would typically generate a CSV or PDF file
    alert('Export functionality would be implemented here. This could generate a CSV or PDF report of orders.');
  }
  
  // Initial load
  loadOrders();
});