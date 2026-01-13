
let ws;
let currentToken = "";
let currentUserEmail = "";

// API Configuration
const API_BASE = "http://localhost:9999";
const WS_BASE = "ws://localhost:9999";

// Check authentication on page load
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const userEmail = localStorage.getItem('userEmail');
  const userRole = localStorage.getItem('userRole');
  
  // Display user info
  const userInfoHeader = document.getElementById('userInfoHeader');
  if (userEmail) {
    userInfoHeader.textContent = `👤 ${userEmail}`;
  }
  
  // Check if authenticated
  if (!token || !userEmail) {
    const shouldLogin = confirm('⚠️ Bạn chưa đăng nhập. Bạn có muốn đăng nhập không?');
    if (shouldLogin) {
      window.location.href = '../auth/login/index.html';
    }
    return;
  }
  
  // Auto-connect with stored token
  connectWithToken(token);
  
  // Setup logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
  
  // Setup send button and enter key
  const sendBtn = document.getElementById('sendBtn');
  const textInput = document.getElementById('text');
  
  if (sendBtn) {
    sendBtn.addEventListener('click', send);
  }
  
  if (textInput) {
    textInput.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        send();
      }
    });
  }
});

// Handle logout
function handleLogout() {
  if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
    // Disconnect websocket if connected
    if (ws) {
      ws.close();
    }
    
    // Clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    
    // Redirect to login
    window.location.href = '../auth/login/index.html';
  }
}

// Update UI status
function updateStatus(connected, message) {
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const sendBtn = document.getElementById("sendBtn");
  const textInput = document.getElementById("text");
  
  if (connected) {
    statusDot.classList.add("connected");
    statusText.textContent = message || "Connected";
    sendBtn.disabled = false;
    textInput.disabled = false;
    textInput.focus();
  } else {
    statusDot.classList.remove("connected");
    statusText.textContent = message || "Disconnected";
    sendBtn.disabled = true;
    textInput.disabled = true;
  }
}

// Load chat history
async function loadChatHistory() {
  try {
    console.log("Loading chat history...");
    const response = await fetch(`${API_BASE}/api/chat/messages?limit=50`, {
      headers: {
        Authorization: `Bearer ${currentToken}`
      }
    });
    
    console.log("Response status:", response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Server error:", errorText);
      throw new Error(`Failed to load chat history: ${response.status}`);
    }
    
    const result = await response.json();
    console.log("Chat history result:", result);
    
    if (result.data) {
      displayChatHistory(result.data);
    } else {
      console.warn("No data in response");
      displayChatHistory([]);
    }
  } catch (error) {
    console.error("Error loading chat history:", error);
    const box = document.getElementById("box");
    box.innerHTML = "";
    showError(`Failed to load chat history: ${error.message}`);
  }
}

// Display chat history
function displayChatHistory(messages) {
  const box = document.getElementById("box");
  box.innerHTML = "";
  
  if (messages.length === 0) {
    box.innerHTML = '<div class="loading">No messages yet. Start the conversation!</div>';
    return;
  }
  
  messages.reverse().forEach(msg => {
    addMessageToBox(msg.userEmail, msg.text, msg.createdAt, false);
  });
  
  scrollToBottom();
}

// Add message to chat box
function addMessageToBox(userEmail, text, timestamp, animate = true) {
  const box = document.getElementById("box");
  const messageDiv = document.createElement("div");
  // normalize both sides to avoid casing/whitespace mismatch
  const normalizedUserEmail = (userEmail || "").toString().toLowerCase().trim();
  const isOwn = normalizedUserEmail && currentUserEmail && normalizedUserEmail === currentUserEmail;
  messageDiv.className = `message ${isOwn ? 'own' : 'other'}`;
  
  console.log(`Adding message: raw='${userEmail}' normalized='${normalizedUserEmail}' (current='${currentUserEmail}') -> ${isOwn ? 'own' : 'other'}`);
  
  const senderDiv = document.createElement("div");
  senderDiv.className = "sender";
  senderDiv.textContent = userEmail;
  
  const textDiv = document.createElement("div");
  textDiv.className = "text";
  textDiv.textContent = text;
  
  const timeDiv = document.createElement("div");
  timeDiv.className = "time";
  timeDiv.textContent = formatTime(timestamp);
  
  messageDiv.appendChild(senderDiv);
  messageDiv.appendChild(textDiv);
  messageDiv.appendChild(timeDiv);
  
  if (!animate) {
    messageDiv.style.animation = "none";
  }
  
  box.appendChild(messageDiv);
  scrollToBottom();
}

// Format timestamp
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) {
    return "Just now";
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}m ago`;
  } else if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else {
    return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}

// Scroll to bottom
function scrollToBottom() {
  const box = document.getElementById("box");
  box.scrollTop = box.scrollHeight;
}

// Show error message
function showError(message) {
  const box = document.getElementById("box");
  const errorDiv = document.createElement("div");
  errorDiv.className = "error-message";
  errorDiv.textContent = message;
  box.appendChild(errorDiv);
  setTimeout(() => errorDiv.remove(), 5000);
}

// Decode JWT to get user email
function decodeToken(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
}

// Connect to WebSocket with token
async function connectWithToken(token) {
  if (!token) {
    showError("No authentication token found. Please login.");
    return;
  }
  
  currentToken = token;
  const decoded = decodeToken(token) || {};
  // try common fields and normalize
  const extractedEmail = (decoded.email || decoded.userEmail || decoded.username || decoded.sub || "").toString();
  currentUserEmail = extractedEmail ? extractedEmail.toLowerCase().trim() : "";
  console.log("Current user email from token:", currentUserEmail);
  
  updateStatus(false, "Connecting...");
  
  // Load chat history first
  const box = document.getElementById("box");
  box.innerHTML = '<div class="loading">Loading chat history...</div>';
  await loadChatHistory();
  
  // Connect WebSocket
  ws = new WebSocket(`${WS_BASE}/ws?token=${encodeURIComponent(token)}`);

  ws.onopen = () => {
    updateStatus(true, "Connected");
  };

  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type === "message") {
      addMessageToBox(m.data.userEmail, m.data.text, new Date().toISOString(), true);
    }
  };
  
  ws.onerror = (error) => {
    console.error("WebSocket error:", error);
    showError("Connection error occurred");
  };
  
  ws.onclose = () => {
    updateStatus(false, "Disconnected");
    showError("Connection closed. Please refresh the page to reconnect.");
  };
}

// Send message
function send() {
  const textInput = document.getElementById("text");
  const message = textInput.value.trim();
  
  if (!message) {
    return;
  }
  
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    showError("Not connected to server");
    return;
  }
  
  ws.send(JSON.stringify({ type: "message", text: message }));
  textInput.value = "";
  textInput.focus();
}

// Initialize on load
window.addEventListener('load', () => {
  updateStatus(false, "Disconnected");
});
