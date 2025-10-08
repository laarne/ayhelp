// Sample data for demonstration
let tasks = [
    {
        id: 1,
        title: "Help with Calculus Homework",
        description: "Need assistance with integration problems for my calculus course. Should be familiar with basic integration techniques.",
        amount: 500,
        category: "academic",
        status: "available",
        deadline: "2024-12-15T18:00",
        location: "Main Campus Library",
        poster: "John D.",
        postedTime: "2 hours ago"
    },
    {
        id: 2,
        title: "Grocery Shopping",
        description: "Need someone to buy groceries from the nearby supermarket. I'll provide the list and payment.",
        amount: 300,
        category: "errands",
        status: "available",
        deadline: "2024-12-14T16:00",
        location: "Near Campus Gate",
        poster: "Maria S.",
        postedTime: "4 hours ago"
    },
    {
        id: 3,
        title: "Fix Laptop Issues",
        description: "My laptop is running slowly and has some software issues. Need someone with IT knowledge to help.",
        amount: 800,
        category: "it_support",
        status: "available",
        deadline: "2024-12-16T20:00",
        location: "Dormitory Building A",
        poster: "Alex R.",
        postedTime: "1 hour ago"
    },
    {
        id: 4,
        title: "Event Setup Assistant",
        description: "Need help setting up for the university fair. Moving tables, chairs, and decorations.",
        amount: 400,
        category: "campus_services",
        status: "available",
        deadline: "2024-12-13T09:00",
        location: "University Auditorium",
        poster: "Sarah L.",
        postedTime: "6 hours ago"
    },
    {
        id: 5,
        title: "Research Paper Review",
        description: "Need someone to review my research paper for grammar, structure, and content. 15 pages, Psychology topic.",
        amount: 600,
        category: "academic",
        status: "available",
        deadline: "2024-12-17T23:59",
        location: "Online",
        poster: "Michael T.",
        postedTime: "3 hours ago"
    },
    {
        id: 6,
        title: "Photography for Event",
        description: "Need a photographer for a small gathering. Should have basic photography skills and camera equipment.",
        amount: 1000,
        category: "other",
        status: "available",
        deadline: "2024-12-14T14:00",
        location: "Campus Garden",
        poster: "Lisa K.",
        postedTime: "5 hours ago"
    }
];

let currentUser = null;
let filteredTasks = [...tasks];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    renderTasks();
});

// Initialize App
function initializeApp() {
    // Set default deadline to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('taskDeadline').min = tomorrow.toISOString().slice(0, 16);
}

// Setup Event Listeners
function setupEventListeners() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// Navigation Functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Modal Functions
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.getElementById('signupModal').style.display = 'none';
}

function showSignupModal() {
    document.getElementById('signupModal').style.display = 'block';
    document.getElementById('loginModal').style.display = 'none';
}

function showCreateTaskModal() {
    if (!currentUser) {
        showLoginModal();
        return;
    }
    document.getElementById('createTaskModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function switchToSignup() {
    closeModal('loginModal');
    showSignupModal();
}

function switchToLogin() {
    closeModal('signupModal');
    showLoginModal();
}

// Authentication Functions
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simulate login
    showMessage('Login successful! Welcome back.', 'success');
    currentUser = {
        name: 'Demo User',
        email: email,
        id: 1
    };
    
    updateUserInterface();
    closeModal('loginModal');
    
    // Clear form
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long!', 'error');
        return;
    }
    
    // Simulate signup
    showMessage('Account created successfully! Welcome to AnyHelp.', 'success');
    currentUser = {
        name: name,
        email: email,
        id: Date.now()
    };
    
    updateUserInterface();
    closeModal('signupModal');
    
    // Clear form
    document.getElementById('signupName').value = '';
    document.getElementById('signupEmail').value = '';
    document.getElementById('signupPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

function updateUserInterface() {
    const navMenu = document.querySelector('.nav-menu');
    
    if (currentUser) {
        // Update navigation for logged in user
        navMenu.innerHTML = `
            <li class="nav-item">
                <a href="#home" class="nav-link active">Home</a>
            </li>
            <li class="nav-item">
                <a href="#tasks" class="nav-link">Tasks</a>
            </li>
            <li class="nav-item">
                <a href="#map" class="nav-link">Map</a>
            </li>
            <li class="nav-item">
                <a href="#messages" class="nav-link">Messages</a>
            </li>
            <li class="nav-item">
                <span class="nav-link">Welcome, ${currentUser.name}</span>
            </li>
            <li class="nav-item">
                <button class="btn btn-secondary" onclick="logout()">Logout</button>
            </li>
        `;
    } else {
        // Default navigation
        navMenu.innerHTML = `
            <li class="nav-item">
                <a href="#home" class="nav-link active">Home</a>
            </li>
            <li class="nav-item">
                <a href="#tasks" class="nav-link">Tasks</a>
            </li>
            <li class="nav-item">
                <a href="#map" class="nav-link">Map</a>
            </li>
            <li class="nav-item">
                <a href="#messages" class="nav-link">Messages</a>
            </li>
            <li class="nav-item">
                <button class="btn btn-primary" onclick="showLoginModal()">Login</button>
            </li>
            <li class="nav-item">
                <button class="btn btn-secondary" onclick="showSignupModal()">Sign Up</button>
            </li>
        `;
    }
}

function logout() {
    currentUser = null;
    updateUserInterface();
    showMessage('You have been logged out.', 'success');
}

// Task Functions
function handleCreateTask(event) {
    event.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const amount = parseInt(document.getElementById('taskAmount').value);
    const category = document.getElementById('taskCategory').value;
    const deadline = document.getElementById('taskDeadline').value;
    
    if (!title || !description || !amount || !category || !deadline) {
        showMessage('Please fill in all fields!', 'error');
        return;
    }
    
    if (amount < 1) {
        showMessage('Amount must be at least ₱1!', 'error');
        return;
    }
    
    // Create new task
    const newTask = {
        id: Date.now(),
        title: title,
        description: description,
        amount: amount,
        category: category,
        status: 'available',
        deadline: deadline,
        location: 'Campus Location',
        poster: currentUser.name,
        postedTime: 'Just now'
    };
    
    tasks.unshift(newTask);
    filteredTasks = [...tasks];
    renderTasks();
    
    showMessage('Task posted successfully!', 'success');
    closeModal('createTaskModal');
    
    // Clear form
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('taskAmount').value = '';
    document.getElementById('taskCategory').value = '';
    document.getElementById('taskDeadline').value = '';
}

function filterTasks() {
    const category = document.getElementById('categoryFilter').value;
    
    if (category === 'all') {
        filteredTasks = [...tasks];
    } else {
        filteredTasks = tasks.filter(task => task.category === category);
    }
    
    renderTasks();
}

function sortTasks() {
    const sortBy = document.getElementById('sortFilter').value;
    
    switch (sortBy) {
        case 'newest':
            filteredTasks.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
            break;
        case 'amount':
            filteredTasks.sort((a, b) => b.amount - a.amount);
            break;
        case 'deadline':
            filteredTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
            break;
    }
    
    renderTasks();
}

function renderTasks() {
    const tasksGrid = document.getElementById('tasksGrid');
    
    if (filteredTasks.length === 0) {
        tasksGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-search" style="font-size: 3rem; color: #9ca3af; margin-bottom: 20px;"></i>
                <h3 style="color: #6b7280; margin-bottom: 12px;">No tasks found</h3>
                <p style="color: #9ca3af;">Try adjusting your filters or check back later.</p>
            </div>
        `;
        return;
    }
    
    tasksGrid.innerHTML = filteredTasks.map(task => `
        <div class="task-card">
            <div class="task-header">
                <div class="task-category ${task.category}">
                    <i class="fas ${getCategoryIcon(task.category)}"></i>
                    ${getCategoryDisplayName(task.category)}
                </div>
                <div class="task-status ${task.status}">
                    ${task.status.replace('_', ' ').toUpperCase()}
                </div>
            </div>
            
            <h3 class="task-title">${task.title}</h3>
            <p class="task-description">${task.description}</p>
            
            <div class="task-footer">
                <div class="task-amount">₱${task.amount.toLocaleString()}</div>
                <div class="task-deadline">
                    <i class="fas fa-clock"></i>
                    ${formatDateTime(task.deadline)}
                </div>
            </div>
            
            <div class="task-location">
                <i class="fas fa-map-marker-alt"></i>
                ${task.location}
            </div>
            
            <div class="task-actions">
                ${currentUser ? `
                    <button class="btn btn-primary btn-small" onclick="acceptTask(${task.id})">
                        <i class="fas fa-check"></i> Accept Task
                    </button>
                    <button class="btn btn-outline btn-small" onclick="viewTaskDetails(${task.id})">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                ` : `
                    <button class="btn btn-primary btn-small" onclick="showLoginModal()">
                        <i class="fas fa-sign-in-alt"></i> Login to Accept
                    </button>
                `}
            </div>
            
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af;">
                Posted by ${task.poster} • ${task.postedTime}
            </div>
        </div>
    `).join('');
}

// Utility Functions
function getCategoryIcon(category) {
    const icons = {
        academic: 'fa-book',
        errands: 'fa-walking',
        it_support: 'fa-laptop',
        campus_services: 'fa-building',
        other: 'fa-question-circle'
    };
    return icons[category] || 'fa-question-circle';
}

function getCategoryDisplayName(category) {
    const names = {
        academic: 'Academic',
        errands: 'Errands',
        it_support: 'IT Support',
        campus_services: 'Campus Services',
        other: 'Other'
    };
    return names[category] || 'Other';
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) {
        return 'Overdue';
    } else if (days === 0) {
        return 'Today';
    } else if (days === 1) {
        return 'Tomorrow';
    } else if (days <= 7) {
        return `${days} days left`;
    } else {
        return date.toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
}

function acceptTask(taskId) {
    if (!currentUser) {
        showLoginModal();
        return;
    }
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        showMessage(`Task "${task.title}" accepted! You can now contact the poster.`, 'success');
        // In a real app, this would update the task status and create a connection
    }
}

function viewTaskDetails(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        alert(`Task Details:\n\nTitle: ${task.title}\nDescription: ${task.description}\nAmount: ₱${task.amount.toLocaleString()}\nDeadline: ${formatDateTime(task.deadline)}\nLocation: ${task.location}\nPosted by: ${task.poster}`);
    }
}

function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert at top of body
    document.body.insertBefore(messageDiv, document.body.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Initialize tasks grid when page loads
window.addEventListener('load', () => {
    renderTasks();
});

// Handle window resize for mobile menu
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        if (hamburger && navMenu) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }
});

// Add some demo interactions
document.addEventListener('DOMContentLoaded', () => {
    // Add click animation to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Add hover effects to cards
    document.querySelectorAll('.task-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
});

// Search functionality (bonus feature)
function searchTasks(query) {
    if (!query.trim()) {
        filteredTasks = [...tasks];
    } else {
        filteredTasks = tasks.filter(task => 
            task.title.toLowerCase().includes(query.toLowerCase()) ||
            task.description.toLowerCase().includes(query.toLowerCase()) ||
            task.category.toLowerCase().includes(query.toLowerCase())
        );
    }
    renderTasks();
}

// Add search input to the page
document.addEventListener('DOMContentLoaded', () => {
    const filters = document.querySelector('.filters');
    if (filters) {
        const searchGroup = document.createElement('div');
        searchGroup.className = 'filter-group';
        searchGroup.innerHTML = `
            <label>Search:</label>
            <input type="text" id="searchInput" placeholder="Search tasks..." onkeyup="searchTasks(this.value)" style="padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background: white; width: 100%;">
        `;
        filters.insertBefore(searchGroup, filters.firstChild);
    }
});
