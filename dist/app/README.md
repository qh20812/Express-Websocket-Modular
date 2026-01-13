# Frontend Application Documentation

## 📁 Structure

```
app/
├── auth/
│   ├── login/          # Login page
│   └── register/       # Registration page
├── users/              # User management (Admin only)
│   └── update/         # Update user page
└── chat/               # Chat page (Customer/All users)
```

## 🔐 Authentication Flow

### 1. Registration (`/auth/register/`)
- User enters: email, password, confirm password, role
- **Validation:**
  - Email format validation
  - Password requirements:
    - Minimum 6 characters
    - At least one uppercase letter
    - At least one special character
  - Password confirmation match
  - Unique email check (409 error if exists)
- **API:** `POST http://localhost:9999/api/users/register`
- **Success:** Redirects to login page

### 2. Login (`/auth/login/`)
- User enters: email, password
- **Validation:**
  - Email format validation
  - Minimum password length
- **API:** `POST http://localhost:9999/api/auth/login`
- **Returns:** 
  - `accessToken` (stored in localStorage)
  - `refreshToken` (stored in HTTP-only cookie)
- **Token Storage:**
  - `localStorage.setItem('token', accessToken)`
  - `localStorage.setItem('userRole', role)` - decoded from JWT
  - `localStorage.setItem('userEmail', email)` - decoded from JWT
- **Role-based Redirection:**
  - `admin` → User Management Page (`/users/`)
  - `customer` → Chat Page (`/chat/`)

## 🛡️ Authorization Middleware

### Admin-Only Pages
**User Management (`/users/index.html`)**
- Checks on page load:
  1. Token exists in localStorage
  2. User role is `admin`
- **Unauthorized actions:**
  - No token → Redirect to login
  - Role is `customer` → Redirect to chat page

## 📄 Pages Overview

### Login Page (`/auth/login/`)
- **Features:**
  - Email/password form
  - Remember me checkbox
  - Input validation
  - JWT token decoding
  - Role-based redirection
- **API:** `POST /api/auth/login`

### Register Page (`/auth/register/`)
- **Features:**
  - Email/password/role form
  - Real-time password validation
  - Unique email validation
  - Password strength indicators
- **API:** `POST /api/users/register`

### User Management Page (`/users/`) - Admin Only
- **Features:**
  - List all users
  - Search by email/ID
  - Delete users
  - Update users
  - Statistics cards
  - Logout button
- **Middleware:** Checks `userRole === 'admin'`
- **APIs:**
  - `GET /api/users` - List users
  - `DELETE /api/users/:id` - Delete user (requires auth token)
  - `PATCH /api/users/:id` - Update user (requires auth token)

### Update User Page (`/users/update/`)
- **Features:**
  - Update email, password, role
  - Auto-load user data by ID from URL
  - Password is optional
- **API:** `PATCH /api/users/:id`

### Chat Page (`/chat/`)
- **Features:**
  - Auto-fills token from localStorage
  - WebSocket connection
  - Real-time messaging
  - Logout button
- **Auth:** Optional but prompts user to login

## 🔑 Token Management

### Access Token
- Stored in: `localStorage.getItem('token')`
- Used in: Authorization header `Bearer ${token}`
- Contains: user ID, email, role

### Refresh Token
- Stored in: HTTP-only cookie
- Managed by: Backend automatically
- Endpoint: `POST /api/auth/refresh`

### Logout
- Clears: `token`, `userRole`, `userEmail` from localStorage
- Redirects to: Login page
- All pages include logout functionality

## 🎨 Design System

- **Colors:**
  - Primary: `#667eea` → `#764ba2` (gradient)
  - Success: `#28a745`
  - Error: `#dc3545`
  - Warning: `#ffc107`
- **Fonts:** Segoe UI, sans-serif
- **Components:**
  - Gradient backgrounds
  - Rounded corners (8px-12px)
  - Box shadows
  - Smooth transitions
  - Hover effects

## 🚀 Usage

1. **First Time:**
   - Open `auth/register/index.html`
   - Create an account with admin or customer role

2. **Login:**
   - Open `auth/login/index.html`
   - Enter credentials
   - Auto-redirected based on role

3. **Admin:**
   - Access user management
   - CRUD operations on users
   - View statistics

4. **Customer:**
   - Access chat page
   - Send messages
   - Real-time communication

## ⚙️ Configuration

Update API URLs in each script.js if needed:
- Default: `http://localhost:9999`
- WebSocket: `ws://localhost:9999`
