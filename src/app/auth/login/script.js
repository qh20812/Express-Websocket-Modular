const API_URL = 'http://localhost:9999/api/auth/login';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberMeCheckbox = document.getElementById('rememberMe');
const submitBtn = document.getElementById('submitBtn');
const errorEl = document.getElementById('error');
const successEl = document.getElementById('success');

// Utility function to decode JWT token
function decodeJWT(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

// Validation functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function showError(message) {
  errorEl.textContent = `❌ ${message}`;
  errorEl.style.display = 'block';
  successEl.style.display = 'none';
}

function showSuccess(message) {
  successEl.textContent = `✅ ${message}`;
  successEl.style.display = 'block';
  errorEl.style.display = 'none';
}

function hideMessages() {
  errorEl.style.display = 'none';
  successEl.style.display = 'none';
}

function setLoading(loading) {
  submitBtn.disabled = loading;
  emailInput.disabled = loading;
  passwordInput.disabled = loading;
  rememberMeCheckbox.disabled = loading;
  
  if (loading) {
    submitBtn.textContent = '⏳ Đang xử lý...';
  } else {
    submitBtn.textContent = '✨ Đăng nhập';
  }
}

// Load saved email if remember me was checked
window.addEventListener('DOMContentLoaded', () => {
  const savedEmail = localStorage.getItem('rememberedEmail');
  if (savedEmail) {
    emailInput.value = savedEmail;
    rememberMeCheckbox.checked = true;
  }
});

// Form submission
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessages();
  
  // Get form values
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const rememberMe = rememberMeCheckbox.checked;
  
  // Validate email
  if (!validateEmail(email)) {
    showError('Email không hợp lệ. Vui lòng kiểm tra lại.');
    emailInput.focus();
    return;
  }
  
  // Validate password
  if (password.length < 6) {
    showError('Mật khẩu phải có ít nhất 6 ký tự.');
    passwordInput.focus();
    return;
  }
  
  // Submit to backend
  try {
    setLoading(true);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include', // Important for cookies
      body: JSON.stringify({
        email,
        password
      })
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      // Handle errors
      if (response.status === 401) {
        throw new Error('Email hoặc mật khẩu không đúng.');
      } else if (result.error && result.error.message) {
        throw new Error(result.error.message);
      } else {
        throw new Error(`Đăng nhập thất bại! Status: ${response.status}`);
      }
    }
    
    // Success - extract access token
    const accessToken = result.data?.accessToken;
    
    if (!accessToken) {
      throw new Error('Không nhận được access token.');
    }
    
    // Store token in localStorage
    localStorage.setItem('token', accessToken);
    localStorage.setItem('accessToken', accessToken); // For compatibility
    
    // Decode token to get user role
    const decodedToken = decodeJWT(accessToken);
    
    if (!decodedToken || !decodedToken.role) {
      throw new Error('Token không hợp lệ.');
    }
    
    const userRole = decodedToken.role;
    const userEmail = decodedToken.email || email;
    
    // Store user info
    localStorage.setItem('userRole', userRole);
    localStorage.setItem('userEmail', userEmail);
    
    // Handle remember me
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email);
    } else {
      localStorage.removeItem('rememberedEmail');
    }
    
    // Show success message
    showSuccess(`🎉 Đăng nhập thành công! Chào mừng ${userEmail}`);
    
    // Redirect based on role
    setTimeout(() => {
      if (userRole === 'admin') {
        window.location.href = '/app/users/';
      } else {
        window.location.href = '/app/chat/';
      }
    }, 1500);
    
  } catch (error) {
    console.error('Login error:', error);
    showError(error.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    setLoading(false);
  }
});