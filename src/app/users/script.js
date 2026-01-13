const API_URL = 'http://localhost:9999/api/users';

// Check authentication and authorization
function checkAuth() {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  
  if (!token || !userRole) {
    alert('⚠️ Bạn cần đăng nhập để truy cập trang này!');
    window.location.href = '../auth/login/index.html';
    return false;
  }
  
  if (userRole !== 'admin') {
    alert('❌ Chỉ quản trị viên mới có thể truy cập trang này!');
    window.location.href = '../chat/index.html';
    return false;
  }
  
  return true;
}

// Check auth on page load
if (!checkAuth()) {
  throw new Error('Unauthorized');
}

// DOM Elements
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const userTableBody = document.getElementById('userTableBody');
const refreshBtn = document.getElementById('refreshBtn');
const totalUsersEl = document.getElementById('totalUsers');
const adminCountEl = document.getElementById('adminCount');
const customerCountEl = document.getElementById('customerCount');
const searchInput = document.getElementById('searchInput');
const userInfoHeader = document.getElementById('userInfoHeader');
const logoutBtn = document.getElementById('logoutBtn');

// Display user info
const userEmail = localStorage.getItem('userEmail');
if (userEmail) {
  userInfoHeader.textContent = `👤 ${userEmail}`;
}

// Store all users for filtering
let allUsers = [];

// Format date to Vietnamese format
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Get role badge HTML
function getRoleBadge(role) {
  if (role === 'admin') {
    return '<span class="badge badge-admin">Quản trị viên</span>';
  }
  return '<span class="badge badge-customer">Khách hàng</span>';
}

// Update statistics
function updateStats(users) {
  const adminCount = users.filter(u => u.role === 'admin').length;
  const customerCount = users.filter(u => u.role === 'customer').length;
  
  totalUsersEl.textContent = users.length;
  adminCountEl.textContent = adminCount;
  customerCountEl.textContent = customerCount;
}

// Render users table
function renderUsers(users) {
  if (users.length === 0) {
    userTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">Không có người dùng nào</td>
      </tr>
    `;
    return;
  }

  const rows = users.map(user => `
    <tr>
      <td class="user-id">${user.id}</td>
      <td class="user-email">${user.email}</td>
      <td>${getRoleBadge(user.role)}</td>
      <td>${formatDate(user.createdAt)}</td>
      <td>${formatDate(user.updatedAt)}</td>
      <td class="actions">
        <button class="btn-action btn-update" onclick="handleUpdate('${user.id}')">✏️ Sửa</button>
        <button class="btn-action btn-delete" onclick="handleDelete('${user.id}', '${user.email}')">🗑️ Xóa</button>
      </td>
    </tr>
  `).join('');

  userTableBody.innerHTML = rows;
}

// Show loading state
function showLoading() {
  loadingEl.style.display = 'block';
  errorEl.style.display = 'none';
}

// Hide loading state
function hideLoading() {
  loadingEl.style.display = 'none';
}

// Show error message
function showError(message) {
  errorEl.textContent = `❌ Lỗi: ${message}`;
  errorEl.style.display = 'block';
  hideLoading();
}

// Filter users based on search query
function filterUsers(query) {
  if (!query.trim()) {
    return allUsers;
  }
  
  const lowerQuery = query.toLowerCase();
  return allUsers.filter(user => {
    return (
      user.id.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery)
    );
  });
}

// Handle search input
function handleSearch() {
  const query = searchInput.value;
  const filtered = filterUsers(query);
  renderUsers(filtered);
  updateStats(filtered);
}

// Handle update button
function handleUpdate(userId) {
  window.location.href = `update/index.html?id=${userId}`;
}

// Handle delete button
async function handleDelete(userId, userEmail) {
  if (!confirm(`Bạn có chắc chắn muốn xóa người dùng:\n${userEmail}?`)) {
    return;
  }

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
      method: 'DELETE',
      headers
    });

    if (!response.ok) {
      throw new Error(`Xóa thất bại! Status: ${response.status}`);
    }

    alert('Xóa người dùng thành công!');
    fetchUsers(); // Reload list
  } catch (error) {
    console.error('Error deleting user:', error);
    alert(`Lỗi: ${error.message}`);
  }
}

// Fetch users from backend
async function fetchUsers() {
  try {
    showLoading();
    
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    allUsers = result.data || [];
    
    // Apply current search filter
    const filtered = filterUsers(searchInput.value);
    renderUsers(filtered);
    updateStats(filtered);
    hideLoading();
  } catch (error) {
    console.error('Error fetching users:', error);
    showError(error.message || 'Không thể kết nối đến server');
  }
}

// Event listeners
refreshBtn.addEventListener('click', () => {
  fetchUsers();
});

searchInput.addEventListener('input', handleSearch);

logoutBtn.addEventListener('click', () => {
  if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    window.location.href = '../auth/login/index.html';
  }
});

// Initial load
fetchUsers();