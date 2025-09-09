// User Dashboard JS
import { auth } from "../js/firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Navigation: Show/Hide sections
const navLinks = document.querySelectorAll('.user-nav-menu a');
const sections = document.querySelectorAll('.user-section');
navLinks.forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    navLinks.forEach(l => l.classList.remove('active'));
    this.classList.add('active');
    const target = this.getAttribute('href').replace('#', '');
    sections.forEach(sec => {
      sec.style.display = sec.id === target ? 'block' : 'none';
    });
  });
});

// Hamburger menu for mobile
const hamburger = document.querySelector('.user-hamburger');
const navMenu = document.querySelector('.user-nav-menu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
  });
}

// Logout functionality
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      await signOut(auth);
      window.location.href = '../index.html';
    } catch (error) {
      alert('Logout failed: ' + error.message);
    }
  });
}

// Upload Product Form (demo only)
const uploadProductForm = document.getElementById('uploadProductForm');
if (uploadProductForm) {
  uploadProductForm.addEventListener('submit', function(e) {
    e.preventDefault();
    // You can add Firebase logic here
    alert('Product uploaded (demo)!');
    uploadProductForm.reset();
  });
}

// Profile update (demo only)
const userProfileForm = document.getElementById('userProfileForm');
if (userProfileForm) {
  userProfileForm.addEventListener('submit', function(e) {
    e.preventDefault();
    // You can add Firebase logic here
    alert('Profile updated (demo)!');
  });
}
