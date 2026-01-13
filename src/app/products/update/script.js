// API Configuration
const API_BASE_URL = 'http://localhost:9999/api';

// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// DOM Elements
const elements = {
  loading: document.getElementById('loading'),
  error: document.getElementById('error'),
  success: document.getElementById('success'),
  formContainer: document.getElementById('formContainer'),
  updateForm: document.getElementById('updateForm'),
  backBtn: document.getElementById('backBtn'),
  cancelBtn: document.getElementById('cancelBtn'),
  productId: document.getElementById('productId'),
  sku: document.getElementById('sku'),
  title: document.getElementById('title'),
  description: document.getElementById('description'),
  price: document.getElementById('price'),
  currency: document.getElementById('currency'),
  category: document.getElementById('category'),
  status: document.getElementById('status'),
  tags: document.getElementById('tags'),
  createdAt: document.getElementById('createdAt'),
  updatedAt: document.getElementById('updatedAt')
};

// Utility Functions
function getAccessToken() {
  return localStorage.getItem('token') || localStorage.getItem('accessToken');
}

function checkAuth() {
  const token = getAccessToken();
  const userRole = localStorage.getItem('userRole');
  
  if (!token || !userRole) {
    alert('⚠️ Bạn cần đăng nhập để truy cập trang này!');
    window.location.href = '/src/app/auth/login/';
    return false;
  }
  
  if (userRole !== 'admin') {
    alert('❌ Chỉ quản trị viên mới có thể cập nhật sản phẩm!');
    window.location.href = '/src/app/products/';
    return false;
  }
  
  return true;
}

function showLoading() {
  elements.loading.style.display = 'block';
  elements.formContainer.style.display = 'none';
  elements.error.style.display = 'none';
  elements.success.style.display = 'none';
}

function hideLoading() {
  elements.loading.style.display = 'none';
  elements.formContainer.style.display = 'block';
}

function showError(message) {
  elements.error.textContent = `❌ ${message}`;
  elements.error.style.display = 'block';
  elements.success.style.display = 'none';
  elements.loading.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSuccess(message) {
  elements.success.textContent = `✅ ${message}`;
  elements.success.style.display = 'block';
  elements.error.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function setFormLoading(loading) {
  const inputs = elements.updateForm.querySelectorAll('input:not([disabled]), textarea, select, button');
  inputs.forEach(input => {
    input.disabled = loading;
  });
}

// API Functions
async function apiRequest(endpoint, options = {}) {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    alert('⚠️ Phiên đăng nhập đã hết hạn!');
    localStorage.clear();
    window.location.href = '/src/app/auth/login/';
    return;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Request failed');
  }

  return data;
}

async function fetchProduct() {
  try {
    showLoading();

    const response = await apiRequest(`/products/${productId}`);
    const product = response.data;

    // Fill form with product data
    elements.productId.value = product.id;
    elements.sku.value = product.sku;
    elements.title.value = product.title;
    elements.description.value = product.description;
    elements.price.value = product.price;
    elements.currency.value = product.currency;
    elements.category.value = product.category;
    elements.status.value = product.status;
    elements.tags.value = product.tags.join(', ');
    elements.createdAt.textContent = formatDate(product.createdAt);
    elements.updatedAt.textContent = formatDate(product.updatedAt);

    hideLoading();
  } catch (error) {
    showError('Lỗi khi tải thông tin sản phẩm: ' + error.message);
  }
}

async function updateProduct(formData) {
  try {
    setFormLoading(true);

    const response = await apiRequest(`/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(formData)
    });

    showSuccess('Cập nhật sản phẩm thành công! Chuyển về danh sách sau 2 giây...');
    
    setTimeout(() => {
      window.location.href = '/src/app/products/';
    }, 2000);

  } catch (error) {
    showError('Lỗi khi cập nhật sản phẩm: ' + error.message);
    setFormLoading(false);
  }
}

// Event Handlers
elements.updateForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    title: elements.title.value.trim(),
    description: elements.description.value.trim(),
    price: parseFloat(elements.price.value),
    currency: elements.currency.value,
    category: elements.category.value.trim(),
    status: elements.status.value,
    tags: elements.tags.value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
  };

  // Validation
  if (!formData.title) {
    showError('Tên sản phẩm không được để trống!');
    elements.title.focus();
    return;
  }

  if (formData.title.length > 200) {
    showError('Tên sản phẩm không được vượt quá 200 ký tự!');
    elements.title.focus();
    return;
  }

  if (!formData.description) {
    showError('Mô tả không được để trống!');
    elements.description.focus();
    return;
  }

  if (isNaN(formData.price) || formData.price < 0) {
    showError('Giá phải là số không âm!');
    elements.price.focus();
    return;
  }

  if (!formData.category) {
    showError('Danh mục không được để trống!');
    elements.category.focus();
    return;
  }

  await updateProduct(formData);
});

elements.backBtn.addEventListener('click', () => {
  if (confirm('Bạn có chắc muốn quay lại? Các thay đổi chưa lưu sẽ bị mất.')) {
    window.location.href = '/src/app/products/';
  }
});

elements.cancelBtn.addEventListener('click', () => {
  if (confirm('Bạn có chắc muốn hủy? Các thay đổi chưa lưu sẽ bị mất.')) {
    window.location.href = '/src/app/products/';
  }
});

// Initialize
async function init() {
  // Check auth
  if (!checkAuth()) {
    return;
  }

  // Check if product ID exists
  if (!productId) {
    showError('Không tìm thấy ID sản phẩm!');
    setTimeout(() => {
      window.location.href = '/src/app/products/';
    }, 2000);
    return;
  }

  // Fetch product data
  await fetchProduct();
}

init();
