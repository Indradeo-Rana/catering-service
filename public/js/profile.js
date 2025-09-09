// profile.js
document.addEventListener('DOMContentLoaded', () => {
  // Check if we're on the profile page
  const profileSection = document.getElementById('profile');
  if (!profileSection) return;
  
  // DOM Elements
  const adminProfileForm = document.getElementById('adminProfileForm');
  const changePasswordForm = document.getElementById('changePasswordForm');
  
  // Load admin profile data
  function loadAdminProfile() {
    const adminUser = localStorage.getItem('adminUser');
    
    if (adminUser) {
      const userData = JSON.parse(adminUser);
      
      // Pre-fill the form with user data
      document.getElementById('adminName').value = userData.name || '';
      document.getElementById('adminEmail').value = userData.email || '';
      document.getElementById('adminPhone').value = userData.phone || '';
    }
  }
  
  // Update admin profile
  if (adminProfileForm) {
    adminProfileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('adminName').value.trim();
      const email = document.getElementById('adminEmail').value.trim();
      const phone = document.getElementById('adminPhone').value.trim();
      
      if (!name || !email) {
        alert('Please fill all required fields');
        return;
      }
      
      try {
        // Get current user data
        const adminUser = localStorage.getItem('adminUser');
        let userData = adminUser ? JSON.parse(adminUser) : {};
        
        // Update user data
        userData.name = name;
        userData.email = email;
        userData.phone = phone;
        
        // Save back to localStorage
        localStorage.setItem('adminUser', JSON.stringify(userData));
        
        // Update UI
        const adminProfile = document.querySelector('.admin-profile span');
        if (adminProfile) {
          adminProfile.textContent = name;
        }
        
        alert('Profile updated successfully!');
        
      } catch (error) {
        console.error('Error updating profile: ', error);
        alert('Error updating profile. Please try again.');
      }
    });
  }
  
  // Change password
  if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const currentPassword = document.getElementById('currentPassword').value;
      const newPassword = document.getElementById('newPassword').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      
      if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill all password fields');
        return;
      }
      
      if (newPassword !== confirmPassword) {
        alert('New passwords do not match');
        return;
      }
      
      if (newPassword.length < 6) {
        alert('Password should be at least 6 characters long');
        return;
      }
      
      try {
        // In a real application, you would verify the current password
        // and update it in your authentication system (Firebase Auth)
        
        // For demo purposes, we'll just show a success message
        alert('Password changed successfully!');
        changePasswordForm.reset();
        
      } catch (error) {
        console.error('Error changing password: ', error);
        alert('Error changing password. Please try again.');
      }
    });
  }
  
  // Initial load
  loadAdminProfile();
});