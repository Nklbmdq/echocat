// DOM Elements
const messageInput = document.getElementById('messageInput');
const chatMessages = document.getElementById('chatMessages');
const emojiBtn = document.getElementById('emojiBtn');
const emojiPicker = document.getElementById('emojiPicker');
const attachBtn = document.getElementById('attachBtn');
const voiceBtn = document.getElementById('voiceBtn');
const callBtn = document.getElementById('callBtn');
const videoCallBtn = document.getElementById('videoCallBtn');
const callUI = document.getElementById('callUI');
const endCallBtn = document.getElementById('endCallBtn');
const themeToggle = document.getElementById('themeToggle');
const logoutBtn = document.getElementById('logoutBtn');
const currentUsername = document.getElementById('currentUsername');
const currentUserAvatar = document.getElementById('currentUserAvatar');
const chatName = document.getElementById('chatName');
const chatStatus = document.getElementById('chatStatus');
const chatAvatar = document.getElementById('chatAvatar');
const friendsList = document.getElementById('friendsList');
const requestsList = document.getElementById('requestsList');
const searchFriends = document.getElementById('searchFriends');

// Modals
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const addFriendModal = document.getElementById('addFriendModal');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');
const addFriendBtn = document.getElementById('addFriendBtn');
const closeAddFriend = document.getElementById('closeAddFriend');
const sendRequestBtn = document.getElementById('sendRequestBtn');
const refreshCaptcha = document.getElementById('refreshCaptcha');
const captchaCanvas = document.getElementById('captchaCanvas');
const captchaInput = document.getElementById('captchaInput');
const captchaMessage = document.getElementById('captchaMessage');

// CAPTCHA variables
let captchaText = '';
const captchaChars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

// Current user and chat state
let currentUser = null;
let currentChat = null;
let socket = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Show login modal initially
    loginModal.style.display = 'flex';
    
    // Generate initial CAPTCHA
    generateCaptcha();
    
    // Event listeners
    emojiBtn.addEventListener('click', toggleEmojiPicker);
    attachBtn.addEventListener('click', sendFile);
    voiceBtn.addEventListener('click', sendVoiceMessage);
    callBtn.addEventListener('click', startCall);
    videoCallBtn.addEventListener('click', startVideoCall);
    endCallBtn.addEventListener('click', endCall);
    themeToggle.addEventListener('click', toggleTheme);
    logoutBtn.addEventListener('click', logout);
    
    // Modals
    showSignup.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.style.display = 'none';
        signupModal.style.display = 'flex';
    });
    
    showLogin.addEventListener('click', function(e) {
        e.preventDefault();
        signupModal.style.display = 'none';
        loginModal.style.display = 'flex';
    });
    
    addFriendBtn.addEventListener('click', function() {
        addFriendModal.style.display = 'flex';
    });
    
    closeAddFriend.addEventListener('click', function() {
        addFriendModal.style.display = 'none';
    });
    
    loginBtn.addEventListener('click', login);
    signupBtn.addEventListener('click', signup);
    sendRequestBtn.addEventListener('click', sendFriendRequest);
    refreshCaptcha.addEventListener('click', generateCaptcha);
    
    // Emoji picker
    createEmojiPicker();
    
    document.querySelectorAll('.emoji-item').forEach(emoji => {
        emoji.addEventListener('click', function() {
            messageInput.value += this.textContent;
            messageInput.focus();
        });
    });
    
    // Handle Enter key for sending messages
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Close emoji picker when clicking outside
    document.addEventListener('click', function(e) {
        if (!emojiBtn.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPicker.classList.remove('active');
        }
    });
    
    // Search friends
    searchFriends.addEventListener('input', searchFriendsList);
    
    // Check for saved theme preference
    checkThemePreference();
});

// Generate CAPTCHA
function generateCaptcha() {
    captchaText = '';
    const canvas = captchaCanvas;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Generate random text
    for (let i = 0; i < 6; i++) {
        const char = captchaChars.charAt(Math.floor(Math.random() * captchaChars.length));
        captchaText += char;
    }
    
    // Draw text
    ctx.font = '30px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    for (let i = 0; i < captchaText.length; i++) {
        const x = 30 + i * 25;
        const y = 30;
        const angle = (Math.random() * 0.4) - 0.2;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillText(captchaText[i], 0, 0);
        ctx.restore();
    }
    
    // Draw some noise
    ctx.strokeStyle = '#aaa';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.stroke();
    }
    
    // Clear input
    captchaInput.value = '';
    captchaMessage.textContent = '';
    captchaMessage.className = 'captcha-message';
}

// Create emoji picker
function createEmojiPicker() {
    const emojis = ['😀', '😂', '😍', '😎', '👍', '👏', '❤️', '🔥', '🎉', '🚀', '💯', '🙏', '🤔', '😢', '😡', '😴'];
    emojiPicker.innerHTML = '';
    
    emojis.forEach(emoji => {
        const emojiItem = document.createElement('div');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiPicker.appendChild(emojiItem);
    });
}

// Toggle emoji picker
function toggleEmojiPicker() {
    emojiPicker.classList.toggle('active');
}

// Send file
function sendFile() {
    alert('File attachment clicked! In a real app, this would open a file picker.');
}

// Send voice message
function sendVoiceMessage() {
    alert('Voice message recording started! Hold to record, release to send.');
}

// Start call
function startCall() {
    if (!currentChat) {
        alert('Please select a friend to call');
        return;
    }
    
    document.getElementById('callerName').textContent = currentChat.name;
    document.getElementById('callerAvatar').textContent = currentChat.avatar;
    document.getElementById('callStatus').textContent = 'Calling...';
    callUI.classList.add('active');
    
    // Simulate call connection
    setTimeout(() => {
        document.getElementById('callStatus').textContent = 'Connected';
    }, 3000);
}

// Start video call
function startVideoCall() {
    if (!currentChat) {
        alert('Please select a friend to call');
        return;
    }
    
    document.getElementById('callerName').textContent = currentChat.name;
    document.getElementById('callerAvatar').textContent = currentChat.avatar;
    document.getElementById('callStatus').textContent = 'Video Calling...';
    callUI.classList.add('active');
    
    // Simulate call connection
    setTimeout(() => {
        document.getElementById('callStatus').textContent = 'Connected (Video)';
    }, 3000);
}

// End call
function endCall() {
    callUI.classList.remove('active');
}

// Toggle dark/light mode
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        themeToggle.classList.remove('fa-moon');
        themeToggle.classList.add('fa-sun');
    } else {
        themeToggle.classList.remove('fa-sun');
        themeToggle.classList.add('fa-moon');
    }
    
    // Save preference to localStorage
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

// Check for saved theme preference
function checkThemePreference() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.classList.remove('fa-moon');
        themeToggle.classList.add('fa-sun');
    }
}

// Login function
function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        alert('Please enter both username and password');
        return;
    }
    
    // In a real app, this would be an API call
    // For demo, we'll simulate a successful login
    currentUser = {
        username: username,
        avatar: username.substring(0, 2).toUpperCase()
    };
    
    currentUsername.textContent = currentUser.username;
    currentUserAvatar.textContent = currentUser.avatar;
    loginModal.style.display = 'none';
    
    // Initialize chat
    initializeChat();
}

// Signup function
function signup() {
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const userInput = captchaInput.value.trim();
    
    if (!username || !password || !confirmPassword) {
        captchaMessage.textContent = 'Please fill in all fields';
        captchaMessage.className = 'captcha-message error';
        return;
    }
    
    if (password !== confirmPassword) {
        captchaMessage.textContent = 'Passwords do not match';
        captchaMessage.className = 'captcha-message error';
        return;
    }
    
    if (userInput !== captchaText) {
        captchaMessage.textContent = 'Incorrect CAPTCHA. Please try again.';
        captchaMessage.className = 'captcha-message error';
        generateCaptcha();
        return;
    }
    
    // In a real app, this would be an API call
    // For demo, we'll simulate successful signup
    currentUser = {
        username: username,
        avatar: username.substring(0, 2).toUpperCase()
    };
    
    captchaMessage.textContent = 'Account created successfully!';
    captchaMessage.className = 'captcha-message success';
    
    // Reset form and show login after delay
    setTimeout(() => {
        signupModal.style.display = 'none';
        currentUsername.textContent = currentUser.username;
        currentUserAvatar.textContent = currentUser.avatar;
        captchaMessage.textContent = '';
        captchaMessage.className = 'captcha-message';
        
        // Initialize chat
        initializeChat();
    }, 1500);
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        currentChat = null;
        loginModal.style.display = 'flex';
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
        
        // Clear chat
        chatMessages.innerHTML = '';
        chatName.textContent = 'Select a friend';
        chatStatus.textContent = 'No friend selected';
        chatAvatar.textContent = 'S';
    }
}

// Send friend request
function sendFriendRequest() {
    const username = document.getElementById('friendUsername').value.trim();
    
    if (!username) {
        alert('Please enter a username');
        return;
    }
    
    // In a real app, this would be an API call
    alert(`Friend request sent to ${username}!`);
    addFriendModal.style.display = 'none';
    document.getElementById('friendUsername').value = '';
}

// Initialize chat
function initializeChat() {
    // In a real app, this would fetch friends from the server
    loadFriends();
    loadRequests();
    
    // Connect to WebSocket (simulated)
    connectWebSocket();
}

// Load friends list
function loadFriends() {
    // Simulated friends data
    const friends = [
        { id: 1, name: 'John Smith', avatar: 'JS', status: 'Online - Playing games' },
        { id: 2, name: 'Mary Johnson', avatar: 'MJ', status: 'Online' },
        { id: 3, name: 'Tech Support', avatar: 'TB', status: 'Away' },
        { id: 4, name: 'Alex Davis', avatar: 'AD', status: 'Online' },
        { id: 5, name: 'Sarah Roberts', avatar: 'SR', status: 'Offline' }
    ];
    
    friendsList.innerHTML = '';
    
    friends.forEach(friend => {
        const friendItem = document.createElement('div');
        friendItem.className = 'friend-item';
        friendItem.dataset.id = friend.id;
        
        friendItem.innerHTML = `
            <div class="friend-avatar-container">
                <div class="friend-avatar">${friend.avatar}</div>
                <div class="online-status" style="${friend.status.includes('Online') ? '' : 'background-color: #667781;'}"></div>
            </div>
            <div class="friend-info">
                <div class="friend-name">${friend.name}</div>
                <div class="friend-status">${friend.status}</div>
            </div>
        `;
        
        friendItem.addEventListener('click', function() {
            document.querySelectorAll('.friend-item').forEach(item => item.classList.remove('active'));
            this.classList.add('active');
            
            // Set current chat
            currentChat = friend;
            chatName.textContent = friend.name;
            chatStatus.textContent = friend.status;
            chatAvatar.textContent = friend.avatar;
        });
        
        friendsList.appendChild(friendItem);
    });
}

// Load friend requests
function loadRequests() {
    // Simulated requests data
    const requests = [
        { id: 1, name: 'Alex Brown', avatar: 'AB', status: 'Sent you a friend request' },
        { id: 2, name: 'Chris Davis', avatar: 'CD', status: 'Sent you a friend request' }
    ];
    
    requestsList.innerHTML = '';
    
    requests.forEach(request => {
        const requestItem = document.createElement('div');
        requestItem.className = 'request-item';
        requestItem.dataset.id = request.id;
        
        requestItem.innerHTML = `
            <div class="request-avatar">${request.avatar}</div>
            <div class="request-info">
                <div class="request-name">${request.name}</div>
                <div class="request-status">${request.status}</div>
            </div>
            <div class="request-actions">
                <button class="accept-btn"><i class="fas fa-check"></i></button>
                <button class="decline-btn"><i class="fas fa-times"></i></button>
            </div>
        `;
        
        requestItem.querySelector('.accept-btn').addEventListener('click', function(e) {
            e.stopPropagation();
            alert(`Accepted friend request from ${request.name}`);
            requestItem.remove();
        });
        
        requestItem.querySelector('.decline-btn').addEventListener('click', function(e) {
            e.stopPropagation();
            alert(`Declined friend request from ${request.name}`);
            requestItem.remove();
        });
        
        requestsList.appendChild(requestItem);
    });
}

// Search friends
function searchFriendsList() {
    const searchTerm = searchFriends.value.toLowerCase();
    const friendItems = document.querySelectorAll('.friend-item');
    
    friendItems.forEach(item => {
        const name = item.querySelector('.friend-name').textContent.toLowerCase();
        if (name.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Connect to WebSocket (simulated)
function connectWebSocket() {
    // In a real app, this would connect to a WebSocket server
    console.log('Connecting to WebSocket server...');
    
    // Simulate receiving messages
    setInterval(() => {
        if (currentChat && Math.random() > 0.7) {
            simulateIncomingMessage();
        }
    }, 5000);
}

// Simulate incoming message
function simulateIncomingMessage() {
    const replies = [
        "That's interesting!",
        "I see what you mean.",
        "Thanks for sharing!",
        "How does that work?",
        "Can you tell me more?",
        "That's a great point!",
        "I hadn't thought of that.",
        "What do you think about...?",
        "That makes sense.",
        "I agree with you.",
        "Let me check that out!",
        "Sounds good to me.",
        "I'll get back to you on that."
    ];
    
    const reply = replies[Math.floor(Math.random() * replies.length)];
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', 'received');
    
    const messageHeader = document.createElement('div');
    messageHeader.classList.add('message-header');
    
    const messageUsername = document.createElement('div');
    messageUsername.classList.add('message-username');
    messageUsername.textContent = currentChat.name;
    
    const messageTime = document.createElement('div');
    messageTime.classList.add('message-time');
    const now = new Date();
    messageTime.textContent = now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    
    const messageText = document.createElement('div');
    messageText.classList.add('message-text');
    messageText.textContent = reply;
    
    messageHeader.appendChild(messageUsername);
    messageHeader.appendChild(messageTime);
    messageElement.appendChild(messageHeader);
    messageElement.appendChild(messageText);
    
    chatMessages.appendChild(messageElement);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send message
function sendMessage() {
    const message = messageInput.value.trim();
    
    if (message && currentChat) {
        // Create message element
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'sent');
        
        const messageHeader = document.createElement('div');
        messageHeader.classList.add('message-header');
        
        const messageUsername = document.createElement('div');
        messageUsername.classList.add('message-username');
        messageUsername.textContent = 'You';
        
        const messageTime = document.createElement('div');
        messageTime.classList.add('message-time');
        const now = new Date();
        messageTime.textContent = now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
        
        const messageText = document.createElement('div');
        messageText.classList.add('message-text');
        messageText.textContent = message;
        
        messageHeader.appendChild(messageUsername);
        messageHeader.appendChild(messageTime);
        messageElement.appendChild(messageHeader);
        messageElement.appendChild(messageText);
        
        chatMessages.appendChild(messageElement);
        
        // Clear input and hide emoji picker
        messageInput.value = '';
        emojiPicker.classList.remove('active');
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // In a real app, this would send the message via WebSocket
        console.log(`Sending message to ${currentChat.name}: ${message}`);
    }
}
