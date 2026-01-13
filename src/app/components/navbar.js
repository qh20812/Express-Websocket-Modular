// Navbar functionality
function initNavbar() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.navbar-link');
  
  // Set active link based on current path
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (currentPath.includes(href.replace('/src/app', ''))) {
      link.classList.add('active');
    }
  });

  // Mobile menu toggle
  const navbarToggle = document.getElementById('navbarToggle');
  const navbarMenu = document.getElementById('navbarMenu');
  
  if (navbarToggle && navbarMenu) {
    navbarToggle.addEventListener('click', () => {
      navbarMenu.classList.toggle('open');
    });
  }

  // Update user info in navbar
  const userEmail = localStorage.getItem('userEmail');
  const userRole = localStorage.getItem('userRole');
  const navbarUserEl = document.getElementById('navbarUser');
  
  if (navbarUserEl && userEmail) {
    const roleEmoji = userRole === 'admin' ? '👑' : '👤';
    const roleText = userRole === 'admin' ? 'Admin' : 'User';
    navbarUserEl.innerHTML = `${roleEmoji} ${userEmail} <span style="opacity: 0.8">(${roleText})</span>`;
  }
}

// Initialize navbar when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavbar);
} else {
  initNavbar();
}
