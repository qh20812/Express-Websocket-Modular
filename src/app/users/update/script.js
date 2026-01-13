const API_URL = 'http://localhost:9999/api/users';

// DOM Elements
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const successEl = document.getElementById('success');
const formContainer = document.getElementById('formContainer');
const updateForm = document.getElementById('updateForm');
const backBtn = document.getElementById('backBtn');
const cancelBtn = document.getElementById('cancelBtn');

const userIdInput = document.getElementById('userId');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const roleSelect = document.getElementById('role');
const createdAtSpan = document.getElementById('createdAt');
const updatedAtSpan = document.getElementById('updatedAt');

// Get user ID from URL
function getUserIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// Format date to Vietnamese format
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// Show loading state
function showLoading() {
  loadingEl.style.display = 'block';
  formContainer.style.display = 'none';
  errorEl.style.display = 'none';
  successEl.style.display = 'none';
}

// Hide loading state
function hideLoading() {
  loadingEl.style.display = 'none';
  formContainer.style.display = 'block';
}

// Show error message
function showError(message) {
  errorEl.textContent = `❌ Lỗi: ${message}`;
  errorEl.style.display = 'block';
  successEl.style.display = 'none';
}

// Show success message
function showSuccess(message) {
  successEl.textContent = `✅ ${message}`;
  successEl.style.display = 'block';
  errorEl.style.display = 'none';
  
  // Auto hide after 3 seconds
  setTimeout(() => {
    successEl.style.display = 'none';
  }, 3000);
}

// Fetch user data by ID
async function fetchUserById(userId) {
  try {
    showLoading();
    
    // Get token from localStorage (if using auth)
    const token = localStorage.getItem('token');
    const headers = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/${userId}`, {
      headers
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    const user = result.data;
    
    // Populate form
    userIdInput.value = user.id;
    emailInput.value = user.email;
    roleSelect.value = user.role;
    createdAtSpan.textContent = formatDate(user.createdAt);
    updatedAtSpan.textContent = formatDate(user.updatedAt);
    
    hideLoading();
  } catch (error) {
    console.error('Error fetching user:', error);
    showError(error.message || 'Không thể tải thông tin người dùng');
    loadingEl.style.display = 'none';
  }
}

// Update user
async function updateUser(userId, data) {
  try {
    // Get token from localStorage (if using auth)
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/${userId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Cập nhật thất bại! Status: ${response.status}`);
    }
    
    const result = await response.json();
    return result.data;
  } catch (error) {
    throw error;
  }
}

// Handle form submission
updateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const userId = getUserIdFromUrl();
  if (!userId) {
    showError('Không tìm thấy ID người dùng');
    return;
  }
  
  // Build update data
  const updateData = {
    email: emailInput.value.trim(),
    role: roleSelect.value
  };
  
  // Only include password if it's provided
  if (passwordInput.value) {
    updateData.password = passwordInput.value;
  }
  
  try {
    // Disable form while updating
    const submitBtn = updateForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang cập nhật...';
    
    const updatedUser = await updateUser(userId, updateData);
    
    showSuccess('Cập nhật người dùng thành công!');
    
    // Update displayed dates
    updatedAtSpan.textContent = formatDate(updatedUser.updatedAt);
    
    // Clear password field
    passwordInput.value = '';
    
    // Re-enable form
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
    
  } catch (error) {
    console.error('Error updating user:', error);
    showError(error.message || 'Không thể cập nhật người dùng');
    
    // Re-enable form
    const submitBtn = updateForm.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.textContent = '💾 Cập nhật';
  }
});

// Back button handler
backBtn.addEventListener('click', () => {
  window.location.href = '../index.html';
});

// Cancel button handler
cancelBtn.addEventListener('click', () => {
  if (confirm('Bạn có chắc chắn muốn hủy? Các thay đổi chưa lưu sẽ bị mất.')) {
    window.location.href = '../index.html';
  }
});

// Initial load
const userId = getUserIdFromUrl();
if (!userId) {
  showError('Không tìm thấy ID người dùng trong URL');
  loadingEl.style.display = 'none';
} else {
  fetchUserById(userId);
}