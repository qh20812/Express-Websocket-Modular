// API Configuration
const API_BASE_URL = 'http://localhost:9999/api';

// State Management
let currentUser = null;
let allProducts = [];
let currentPage = 1;
let totalPages = 1;
let filters = {
  search: '',
  category: '',
  status: '',
  sort: 'newest',
  minPrice: '',
  maxPrice: ''
};
let editingProductId = null;

// DOM Elements
const elements = {
  userInfoHeader: document.getElementById('userInfoHeader'),
  loading: document.getElementById('loading'),
  error: document.getElementById('error'),
  productsGrid: document.getElementById('productsGrid'),
  pagination: document.getElementById('pagination'),
  refreshBtn: document.getElementById('refreshBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  addProductBtn: document.getElementById('addProductBtn'),
  searchInput: document.getElementById('searchInput'),
  categoryFilter: document.getElementById('categoryFilter'),
  statusFilter: document.getElementById('statusFilter'),
  sortFilter: document.getElementById('sortFilter'),
  minPrice: document.getElementById('minPrice'),
  maxPrice: document.getElementById('maxPrice'),
  totalProducts: document.getElementById('totalProducts'),
  activeProducts: document.getElementById('activeProducts'),
  inactiveProducts: document.getElementById('inactiveProducts'),
  productModal: document.getElementById('productModal'),
  modalTitle: document.getElementById('modalTitle'),
  productForm: document.getElementById('productForm'),
  closeModal: document.getElementById('closeModal'),
  cancelBtn: document.getElementById('cancelBtn')
};

// Utility Functions
function getAccessToken() {
  return localStorage.getItem('token') || localStorage.getItem('accessToken');
}

function setAccessToken(token) {
  localStorage.setItem('token', token);
  localStorage.setItem('accessToken', token);
}

function removeAccessToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userEmail');
}

function showLoading() {
  elements.loading.style.display = 'block';
  elements.productsGrid.style.display = 'none';
  elements.error.style.display = 'none';
}

function hideLoading() {
  elements.loading.style.display = 'none';
  elements.productsGrid.style.display = 'grid';
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.style.display = 'block';
  elements.loading.style.display = 'none';
}

function formatPrice(price, currency) {
  if (currency === 'VND') {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  } else {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  }
}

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
    removeAccessToken();
    window.location.href = '/app/auth/login/';
    return;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Request failed');
  }

  return data;
}

async function fetchCurrentUser() {
  try {
    const token = getAccessToken();
    if (!token) {
      window.location.href = '/app/auth/login/';
      return;
    }

    // Decode JWT to get user info
    const payload = JSON.parse(atob(token.split('.')[1]));
    currentUser = {
      userId: payload.sub,
      role: payload.role
    };

    updateUserHeader();
    
    // Show add button only for admin
    if (currentUser.role === 'admin') {
      elements.addProductBtn.style.display = 'block';
    }
  } catch (error) {
    console.error('Error fetching current user:', error);
    window.location.href = '/app/auth/login/';
  }
}

function updateUserHeader() {
  if (currentUser) {
    const roleText = currentUser.role === 'admin' ? 'Quản trị viên' : 'Khách hàng';
    const roleEmoji = currentUser.role === 'admin' ? '👑' : '👤';
    elements.userInfoHeader.textContent = `${roleEmoji} ${roleText}`;
  }
}

async function fetchProducts() {
  try {
    showLoading();

    const params = new URLSearchParams({
      page: currentPage,
      limit: 12
    });

    if (filters.search) params.append('q', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

    const response = await apiRequest(`/products?${params}`);
    const { products, pagination } = response.data;

    allProducts = products;
    totalPages = pagination.totalPages;

    updateStats(products);
    renderProducts(products);
    renderPagination(pagination);
    updateCategoryFilter(products);

    hideLoading();
  } catch (error) {
    showError('Lỗi khi tải danh sách sản phẩm: ' + error.message);
  }
}

function updateStats(products) {
  // Get stats from current page
  const activeCount = products.filter(p => p.status === 'active').length;
  const inactiveCount = products.filter(p => p.status === 'inactive').length;

  elements.totalProducts.textContent = products.length;
  elements.activeProducts.textContent = activeCount;
  elements.inactiveProducts.textContent = inactiveCount;
}

function updateCategoryFilter(products) {
  const categories = [...new Set(products.map(p => p.category))];
  const currentValue = elements.categoryFilter.value;
  
  elements.categoryFilter.innerHTML = '<option value="">Tất cả danh mục</option>';
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    elements.categoryFilter.appendChild(option);
  });
  
  elements.categoryFilter.value = currentValue;
}

function renderProducts(products) {
  if (products.length === 0) {
    elements.productsGrid.innerHTML = '<div class="empty-state">Không tìm thấy sản phẩm nào</div>';
    return;
  }

  elements.productsGrid.innerHTML = products.map(product => `
    <div class="product-card">
      <div class="product-header">
        <span class="product-sku">${product.sku}</span>
        <span class="product-status status-${product.status}">
          ${product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </div>
      
      <h3 class="product-title">${product.title}</h3>
      <p class="product-description">${product.description}</p>
      
      <div class="product-price">${formatPrice(product.price, product.currency)}</div>
      
      <div class="product-info">
        <div class="info-row">
          <span class="info-label">Danh mục:</span>
          <span>${product.category}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Ngày tạo:</span>
          <span>${formatDate(product.createdAt)}</span>
        </div>
      </div>
      
      ${product.tags && product.tags.length > 0 ? `
        <div class="product-tags">
          ${product.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
      ` : ''}
      
      ${currentUser && currentUser.role === 'admin' ? `
        <div class="product-actions">
          <button class="btn-edit" onclick="editProduct('${product.id}')">✏️ Sửa</button>
          <button class="btn-delete" onclick="deleteProduct('${product.id}', '${product.title}')">🗑️ Xóa</button>
        </div>
      ` : ''}
    </div>
  `).join('');
}

function renderPagination(pagination) {
  const { page, totalPages } = pagination;
  
  elements.pagination.innerHTML = `
    <button class="pagination-btn" onclick="changePage(${page - 1})" ${page === 1 ? 'disabled' : ''}>
      ← Trước
    </button>
    <span class="pagination-info">Trang ${page} / ${totalPages}</span>
    <button class="pagination-btn" onclick="changePage(${page + 1})" ${page === totalPages ? 'disabled' : ''}>
      Sau →
    </button>
  `;
}

function changePage(page) {
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  fetchProducts();
}

// Modal Functions
function openModal(title = 'Thêm sản phẩm mới') {
  elements.modalTitle.textContent = title;
  elements.productModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModalHandler() {
  elements.productModal.classList.remove('show');
  document.body.style.overflow = 'auto';
  elements.productForm.reset();
  editingProductId = null;
}

function openAddProductModal() {
  editingProductId = null;
  elements.productForm.reset();
  openModal('Thêm sản phẩm mới');
}

async function editProduct(productId) {
  // Redirect to update page
  window.location.href = `/src/app/products/update/?id=${productId}`;
}

async function deleteProduct(productId, productTitle) {
  if (!confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${productTitle}"?`)) {
    return;
  }

  try {
    await apiRequest(`/products/${productId}`, {
      method: 'DELETE'
    });

    alert('Xóa sản phẩm thành công!');
    fetchProducts();
  } catch (error) {
    alert('Lỗi khi xóa sản phẩm: ' + error.message);
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();

  const formData = {
    sku: document.getElementById('sku').value.trim(),
    title: document.getElementById('title').value.trim(),
    description: document.getElementById('description').value.trim(),
    price: parseFloat(document.getElementById('price').value),
    currency: document.getElementById('currency').value,
    category: document.getElementById('category').value.trim(),
    status: document.getElementById('status').value,
    tags: document.getElementById('tags').value.split(',').map(t => t.trim()).filter(t => t)
  };

  try {
    if (editingProductId) {
      // Update product (without SKU)
      const { sku, ...updateData } = formData;
      await apiRequest(`/products/${editingProductId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });
      alert('Cập nhật sản phẩm thành công!');
    } else {
      // Create new product
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      alert('Thêm sản phẩm thành công!');
    }

    closeModalHandler();
    fetchProducts();
  } catch (error) {
    alert('Lỗi: ' + error.message);
  }
}

function handleLogout() {
  if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
    removeAccessToken();
    window.location.href = '/app/auth/login/';
  }
}

function applyFilters() {
  currentPage = 1;
  fetchProducts();
}

// Event Listeners
elements.refreshBtn.addEventListener('click', () => {
  currentPage = 1;
  fetchProducts();
});

elements.logoutBtn.addEventListener('click', handleLogout);

if (elements.addProductBtn) {
  elements.addProductBtn.addEventListener('click', openAddProductModal);
}

elements.searchInput.addEventListener('input', (e) => {
  filters.search = e.target.value;
  clearTimeout(window.searchTimeout);
  window.searchTimeout = setTimeout(applyFilters, 500);
});

elements.categoryFilter.addEventListener('change', (e) => {
  filters.category = e.target.value;
  applyFilters();
});

elements.statusFilter.addEventListener('change', (e) => {
  filters.status = e.target.value;
  applyFilters();
});

elements.sortFilter.addEventListener('change', (e) => {
  filters.sort = e.target.value;
  applyFilters();
});

elements.minPrice.addEventListener('change', (e) => {
  filters.minPrice = e.target.value;
  applyFilters();
});

elements.maxPrice.addEventListener('change', (e) => {
  filters.maxPrice = e.target.value;
  applyFilters();
});

elements.closeModal.addEventListener('click', closeModalHandler);
elements.cancelBtn.addEventListener('click', closeModalHandler);

elements.productModal.addEventListener('click', (e) => {
  if (e.target === elements.productModal) {
    closeModalHandler();
  }
});

elements.productForm.addEventListener('submit', handleProductSubmit);

// Make functions globally available
window.changePage = changePage;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;

// Initialize
async function init() {
  await fetchCurrentUser();
  await fetchProducts();
}

init();
