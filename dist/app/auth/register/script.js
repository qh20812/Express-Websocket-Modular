const API_URL = 'http://localhost:9999/api/users/register';

// DOM Elements
const registerForm = document.getElementById('registerForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const roleSelect = document.getElementById('role');
const submitBtn = document.getElementById('submitBtn');
const errorEl = document.getElementById('error');
const successEl = document.getElementById('success');

// Validation message elements
const emailError = document.getElementById('emailError');
const confirmPasswordError = document.getElementById('confirmPasswordError');

// Password requirement elements
const reqLength = document.getElementById('reqLength');
const reqUppercase = document.getElementById('reqUppercase');
const reqSpecial = document.getElementById('reqSpecial');

// Validation functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) {
  const checks = {
    length: password.length >= 6,
    uppercase: /[A-Z]/.test(password),
    special: /[^\w\s]/.test(password)
  };
  
  return checks;
}

function updatePasswordRequirements(password) {
  const checks = validatePassword(password);
  
  // Update length requirement
  if (checks.length) {
    reqLength.classList.add('valid');
    reqLength.querySelector('.icon').textContent = '✓';
  } else {
    reqLength.classList.remove('valid');
    reqLength.querySelector('.icon').textContent = '○';
  }
  
  // Update uppercase requirement
  if (checks.uppercase) {
    reqUppercase.classList.add('valid');
    reqUppercase.querySelector('.icon').textContent = '✓';
  } else {
    reqUppercase.classList.remove('valid');
    reqUppercase.querySelector('.icon').textContent = '○';
  }
  
  // Update special character requirement
  if (checks.special) {
    reqSpecial.classList.add('valid');
    reqSpecial.querySelector('.icon').textContent = '✓';
  } else {
    reqSpecial.classList.remove('valid');
    reqSpecial.querySelector('.icon').textContent = '○';
  }
  
  return checks.length && checks.uppercase && checks.special;
}

function showError(message) {
  errorEl.textContent = `❌ ${message}`;
  errorEl.style.display = 'block';
  successEl.style.display = 'none';
  
  // Scroll to error
  errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
  if (loading) {
    submitBtn.textContent = '⏳ Đang xử lý...';
  } else {
    submitBtn.textContent = '✨ Đăng ký';
  }
}

// Real-time validation
emailInput.addEventListener('blur', () => {
  const email = emailInput.value.trim();
  if (email && !validateEmail(email)) {
    emailError.textContent = '❌ Email không hợp lệ';
    emailError.style.display = 'block';
    emailInput.classList.add('invalid');
  } else {
    emailError.style.display = 'none';
    emailInput.classList.remove('invalid');
  }
});

emailInput.addEventListener('input', () => {
  emailInput.classList.remove('invalid');
  emailError.style.display = 'none';
});

passwordInput.addEventListener('input', () => {
  updatePasswordRequirements(passwordInput.value);
  
  // Check confirm password match if it has value
  if (confirmPasswordInput.value) {
    if (passwordInput.value !== confirmPasswordInput.value) {
      confirmPasswordError.textContent = '❌ Mật khẩu không khớp';
      confirmPasswordError.style.display = 'block';
      confirmPasswordInput.classList.add('invalid');
    } else {
      confirmPasswordError.style.display = 'none';
      confirmPasswordInput.classList.remove('invalid');
    }
  }
});

confirmPasswordInput.addEventListener('input', () => {
  if (confirmPasswordInput.value !== passwordInput.value) {
    confirmPasswordError.textContent = '❌ Mật khẩu không khớp';
    confirmPasswordError.style.display = 'block';
    confirmPasswordInput.classList.add('invalid');
  } else {
    confirmPasswordError.style.display = 'none';
    confirmPasswordInput.classList.remove('invalid');
  }
});

// Form submission
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessages();
  
  // Get form values
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const role = roleSelect.value;
  
  // Validate email
  if (!validateEmail(email)) {
    showError('Email không hợp lệ. Vui lòng kiểm tra lại.');
    emailInput.focus();
    return;
  }
  
  // Validate password
  const passwordChecks = validatePassword(password);
  if (!passwordChecks.length) {
    showError('Mật khẩu phải có ít nhất 6 ký tự.');
    passwordInput.focus();
    return;
  }
  if (!passwordChecks.uppercase) {
    showError('Mật khẩu phải chứa ít nhất một chữ cái viết hoa.');
    passwordInput.focus();
    return;
  }
  if (!passwordChecks.special) {
    showError('Mật khẩu phải chứa ít nhất một ký tự đặc biệt.');
    passwordInput.focus();
    return;
  }
  
  // Validate password match
  if (password !== confirmPassword) {
    showError('Mật khẩu xác nhận không khớp. Vui lòng nhập lại.');
    confirmPasswordInput.focus();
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
      body: JSON.stringify({
        email,
        password,
        role
      })
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      // Handle errors
      if (response.status === 409) {
        throw new Error('Email này đã được đăng ký. Vui lòng sử dụng email khác.');
      } else if (result.error && result.error.message) {
        throw new Error(result.error.message);
      } else {
        throw new Error(`Đăng ký thất bại! Status: ${response.status}`);
      }
    }
    
    // Success
    showSuccess('🎉 Đăng ký thành công! Đang chuyển hướng...');
    registerForm.reset();
    
    // Redirect to login page after 2 seconds
    setTimeout(() => {
      window.location.href = '../login/index.html';
    }, 2000);
    
  } catch (error) {
    console.error('Registration error:', error);
    showError(error.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    setLoading(false);
  }
});