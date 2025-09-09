
// Admin Dashboard JS (rewritten for robust navigation and modal handling)
import { db } from "../js/firebase-config.js";

// All DOM initialization moved to DOMContentLoaded to prevent errors

// Check if user is authenticated as admin
document.addEventListener('DOMContentLoaded', () => {
  console.log('[admin.js] Checking admin authentication...');
  const adminUser = localStorage.getItem('adminUser');
  console.log('[admin.js] adminUser from localStorage:', adminUser);
  
  if (!adminUser) {
    console.log('[admin.js] No admin user found, redirecting to login');
    window.location.href = '../login.html';
    return;
  }
  
  try {
    // Parse user data
    const userData = JSON.parse(adminUser);
    console.log('[admin.js] Parsed user data:', userData);
    
    if (userData.role !== 'admin') {
      console.log('[admin.js] User role is not admin, redirecting to login');
      window.location.href = '../login.html';
      return;
    }
    
    console.log('[admin.js] Admin authentication successful');
    
    // Update admin profile in header
    const adminProfile = document.querySelector('.admin-profile span');
    if (adminProfile) {
      adminProfile.textContent = userData.name || 'Admin User';
    }

    // DOM Elements - now safely accessible after DOMContentLoaded
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.admin-section');
    const pageTitle = document.getElementById('pageTitle');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const adminSidebar = document.querySelector('.admin-sidebar');
    const logoutBtn = document.getElementById('logoutBtn');

    console.log('[admin.js] Found nav items:', navItems.length);
    console.log('[admin.js] Found sections:', sections.length);

    // Navigation
    navItems.forEach(item => {
      if (item.id !== 'logoutBtn') {
        item.addEventListener('click', (e) => {
          console.log('[admin.js] Nav item clicked:', item);
          const target = item.getAttribute('data-target');
          console.log('[admin.js] Target section:', target);
          
          // Update active navigation item
          navItems.forEach(navItem => navItem.classList.remove('active'));
          item.classList.add('active');
          
          // Show target section
          sections.forEach(section => section.classList.remove('active'));
          const targetSection = document.getElementById(target);
          if (targetSection) {
            targetSection.classList.add('active');
            console.log('[admin.js] Activated section:', target);
            
            // Update page title
            const h2 = targetSection.querySelector('h2');
            if (h2 && pageTitle) {
              pageTitle.textContent = h2.textContent;
            }
          } else {
            console.error('[admin.js] Target section not found:', target);
          }
        });
      }
    });

    // Sidebar toggle for mobile
    if (sidebarToggle && adminSidebar) {
      sidebarToggle.addEventListener('click', () => {
        console.log('[admin.js] Sidebar toggle clicked');
        adminSidebar.classList.toggle('active');
      });
    }

    // Logout functionality
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        console.log('[admin.js] Logout button clicked');
        if (confirm('Are you sure you want to logout?')) {
          // Clear admin authentication
          localStorage.removeItem('adminUser');
          // Redirect to login page
          window.location.href = '../login.html';
        }
      });
    } else {
      console.error('[admin.js] Logout button not found');
    }

    // Modal functionality - moved inside DOMContentLoaded
    const modals = document.querySelectorAll('.modal');
    const modalCloseButtons = document.querySelectorAll('.modal-close');

    // Open modal function
    function openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.style.display = 'flex';
      }
    }

    // Close modal function
    function closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.style.display = 'none';
      }
    }

    // Add event listeners to close modals
    modalCloseButtons.forEach(button => {
      button.addEventListener('click', () => {
        const modal = button.closest('.modal');
        if (modal) {
          modal.style.display = 'none';
        }
      });
    });

    // Close modal when clicking outside
    modals.forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.style.display = 'none';
        }
      });
    });

    // Export functions for use in other files
    window.adminUtils = {
      db,
      openModal,
      closeModal
    };

    console.log('[admin.js] All event listeners attached successfully');
    
  } catch (error) {
    console.error('[admin.js] Error parsing admin user data:', error);
    window.location.href = '../login.html';
    return;
  }
});