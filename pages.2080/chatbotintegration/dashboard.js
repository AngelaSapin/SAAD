// Page content templates for different sections
const pageTemplates = {
    'dashboard': {
        title: 'Dashboard Overview',
        content: ``
    },
    'responses': {
        title: 'Responses Management',
        content: `
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('add-response')">
                        <i class="fas fa-plus"></i> Add New Response
                    </button>
                    <button class="btn btn-secondary">
                        <i class="fas fa-download"></i> Export
                    </button>
                </div>
                <div class="page-search">
                    <input type="text" placeholder="Search responses..." class="search-input">
                    <i class="fas fa-search"></i>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Keyword/Intent</th>
                            <th>Response Type</th>
                            <th>Response Content</th>
                            <th>Usage Count</th>
                            <th>Last Updated</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>greeting, hello, hi</td>
                            <td><span class="badge badge-info">Text</span></td>
                            <td>Hello! How can I assist you today?</td>
                            <td>1,245</td>
                            <td>2024-01-15</td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>farewell, goodbye, bye</td>
                            <td><span class="badge badge-info">Text</span></td>
                            <td>Goodbye! Have a great day!</td>
                            <td>892</td>
                            <td>2024-01-10</td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>help, support, assistance</td>
                            <td><span class="badge badge-warning">Quick Replies</span></td>
                            <td>I'm here to help! What do you need assistance with? [Technical, Billing, General]</td>
                            <td>2,134</td>
                            <td>2024-01-18</td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="pagination">
                <button class="btn-pagination"><i class="fas fa-chevron-left"></i></button>
                <span class="page-number active">1</span>
                <span class="page-number">2</span>
                <span class="page-number">3</span>
                <button class="btn-pagination"><i class="fas fa-chevron-right"></i></button>
            </div>
        `
    },
    'broadcast': {
        title: 'Broadcast Messages',
        content: `
            <div class="broadcast-stats">
                <div class="stat-card">
                    <div class="stat-value">24</div>
                    <div class="stat-label">Total Broadcasts</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">18,492</div>
                    <div class="stat-label">Total Recipients</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">76.5%</div>
                    <div class="stat-label">Open Rate</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">12.3%</div>
                    <div class="stat-label">Click Rate</div>
                </div>
            </div>
            
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('create-broadcast')">
                        <i class="fas fa-bullhorn"></i> Create Broadcast
                    </button>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Status</th>
                            <th>Recipients</th>
                            <th>Sent Date</th>
                            <th>Open Rate</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>New Feature Announcement</td>
                            <td><span class="status-badge badge-success">Sent</span></td>
                            <td>2,450</td>
                            <td>2024-01-18</td>
                            <td>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 85%"></div>
                                    <span>85%</span>
                                </div>
                            </td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-eye"></i></button>
                                <button class="btn-icon"><i class="fas fa-chart-bar"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>Weekly Newsletter</td>
                            <td><span class="status-badge badge-success">Sent</span></td>
                            <td>8,920</td>
                            <td>2024-01-15</td>
                            <td>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 72%"></div>
                                    <span>72%</span>
                                </div>
                            </td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-eye"></i></button>
                                <button class="btn-icon"><i class="fas fa-chart-bar"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    'schedule-broadcast': {
        title: 'Schedule Broadcast',
        content: `
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('schedule-broadcast-modal')">
                        <i class="fas fa-plus"></i> Schedule New Broadcast
                    </button>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Schedule Date</th>
                            <th>Recipients</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Special Offer Announcement</td>
                            <td>2024-01-20 10:00 AM</td>
                            <td>5,340</td>
                            <td><span class="status-badge badge-warning">Scheduled</span></td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>Monthly Newsletter</td>
                            <td>2024-02-01 9:00 AM</td>
                            <td>12,450</td>
                            <td><span class="status-badge badge-warning">Scheduled</span></td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    'chatbot-personas': {
        title: 'Chatbot Personas',
        content: `
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('create-persona')">
                        <i class="fas fa-plus"></i> Create Persona
                    </button>
                </div>
            </div>
            
            <div class="personas-grid">
                <div class="persona-card">
                    <div class="persona-header">
                        <div class="persona-avatar" style="background-color: #4CAF50;">S</div>
                        <div class="persona-info">
                            <h3>Support Assistant</h3>
                            <p>Formal and helpful</p>
                        </div>
                    </div>
                    <div class="persona-details">
                        <p><strong>Tone:</strong> Professional, Helpful</p>
                        <p><strong>Language:</strong> English</p>
                        <p><strong>Used in:</strong> 85% of conversations</p>
                    </div>
                    <div class="persona-actions">
                        <button class="btn-icon"><i class="fas fa-edit"></i></button>
                        <button class="btn-icon"><i class="fas fa-toggle-on"></i></button>
                    </div>
                </div>
                
                <div class="persona-card">
                    <div class="persona-header">
                        <div class="persona-avatar" style="background-color: #2196F3;">M</div>
                        <div class="persona-info">
                            <h3>Marketing Bot</h3>
                            <p>Friendly and engaging</p>
                        </div>
                    </div>
                    <div class="persona-details">
                        <p><strong>Tone:</strong> Friendly, Engaging</p>
                        <p><strong>Language:</strong> English</p>
                        <p><strong>Used in:</strong> 12% of conversations</p>
                    </div>
                    <div class="persona-actions">
                        <button class="btn-icon"><i class="fas fa-edit"></i></button>
                        <button class="btn-icon"><i class="fas fa-toggle-on"></i></button>
                    </div>
                </div>
            </div>
        `
    },
    'subscribers': {
        title: 'Subscribers Management',
        content: `
            <div class="subscribers-stats">
                <div class="stat-card">
                    <div class="stat-value">24,851</div>
                    <div class="stat-label">Total Subscribers</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">1,245</div>
                    <div class="stat-label">New This Month</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">2.3%</div>
                    <div class="stat-label">Unsubscribe Rate</div>
                </div>
            </div>
            
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('import-subscribers')">
                        <i class="fas fa-upload"></i> Import Subscribers
                    </button>
                    <button class="btn btn-secondary">
                        <i class="fas fa-download"></i> Export List
                    </button>
                </div>
                <div class="page-search">
                    <input type="text" placeholder="Search subscribers..." class="search-input">
                    <i class="fas fa-search"></i>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Subscription Date</th>
                            <th>Last Active</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>John Doe</td>
                            <td>john@example.com</td>
                            <td>2024-01-10</td>
                            <td>2024-01-18</td>
                            <td><span class="status-badge badge-success">Active</span></td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-envelope"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-user-slash"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>Jane Smith</td>
                            <td>jane@example.com</td>
                            <td>2024-01-12</td>
                            <td>2024-01-17</td>
                            <td><span class="status-badge badge-success">Active</span></td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-envelope"></i></button>
                                <button class="btn-icon btn-danger"><i class="fas fa-user-slash"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    'chat-audit-logs': {
        title: 'Chat Audit Logs',
        content: `
            <div class="page-header">
                <div class="page-actions">
                    <div class="date-filter">
                        <input type="date" class="filter-input">
                        <span>to</span>
                        <input type="date" class="filter-input">
                        <button class="btn btn-secondary">Filter</button>
                    </div>
                </div>
                <div class="page-search">
                    <input type="text" placeholder="Search logs..." class="search-input">
                    <i class="fas fa-search"></i>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>User</th>
                            <th>Action</th>
                            <th>Details</th>
                            <th>IP Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>2024-01-18 10:30:25</td>
                            <td>User123</td>
                            <td>Message Sent</td>
                            <td>"Hello, I need help with billing"</td>
                            <td>192.168.1.1</td>
                        </tr>
                        <tr>
                            <td>2024-01-18 10:31:10</td>
                            <td>Chatbot</td>
                            <td>Response Generated</td>
                            <td>"I can help with billing. What's your issue?"</td>
                            <td>Server</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    'chatbot-settings': {
        title: 'Chatbot Settings',
        content: `
            <div class="settings-grid">
                <div class="settings-card">
                    <h3><i class="fas fa-cog"></i> General Settings</h3>
                    <div class="settings-form">
                        <div class="form-group">
                            <label>Chatbot Name</label>
                            <input type="text" value="Support Assistant" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Welcome Message</label>
                            <textarea class="form-input">Hello! How can I help you today?</textarea>
                        </div>
                        <button class="btn btn-primary">Save Changes</button>
                    </div>
                </div>
                
                <div class="settings-card">
                    <h3><i class="fas fa-bell"></i> Notification Settings</h3>
                    <div class="settings-form">
                        <div class="form-group checkbox">
                            <input type="checkbox" id="email-notifications" checked>
                            <label for="email-notifications">Email notifications for new conversations</label>
                        </div>
                        <div class="form-group checkbox">
                            <input type="checkbox" id="daily-reports" checked>
                            <label for="daily-reports">Daily performance reports</label>
                        </div>
                        <button class="btn btn-primary">Save Preferences</button>
                    </div>
                </div>
            </div>
        `
    },
    'alumni-management': {
        title: 'Alumni Management',
        content: `
            <div class="page-header">
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('add-alumni')">
                        <i class="fas fa-plus"></i> Add Alumni
                    </button>
                    <button class="btn btn-secondary">
                        <i class="fas fa-download"></i> Export Alumni List
                    </button>
                </div>
                <div class="page-search">
                    <input type="text" placeholder="Search alumni..." class="search-input">
                    <i class="fas fa-search"></i>
                </div>
            </div>
            
            <div class="table-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Graduation Year</th>
                            <th>Degree</th>
                            <th>Current Company</th>
                            <th>Contact</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Alex Johnson</td>
                            <td>2020</td>
                            <td>Computer Science</td>
                            <td>TechCorp Inc.</td>
                            <td>alex@example.com</td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon"><i class="fas fa-envelope"></i></button>
                            </td>
                        </tr>
                        <tr>
                            <td>Maria Garcia</td>
                            <td>2019</td>
                            <td>Business Administration</td>
                            <td>Global Finance</td>
                            <td>maria@example.com</td>
                            <td>
                                <button class="btn-icon"><i class="fas fa-edit"></i></button>
                                <button class="btn-icon"><i class="fas fa-envelope"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    'manage-profile': {
        title: 'Manage Profile',
        content: `
            <div class="profile-container">
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="profile-avatar-large">AJ</div>
                        <div class="profile-info">
                            <h2>Alex Johnson</h2>
                            <p>Chatbot Administrator</p>
                            <p class="profile-email">alex.johnson@company.com</p>
                        </div>
                        <button class="btn btn-secondary">Change Avatar</button>
                    </div>
                    
                    <div class="profile-form">
                        <div class="form-group">
                            <label>Full Name</label>
                            <input type="text" value="Alex Johnson" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" value="alex.johnson@company.com" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" value="+1 (555) 123-4567" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <input type="text" value="Chatbot Administrator" class="form-input" disabled>
                        </div>
                        <button class="btn btn-primary">Update Profile</button>
                    </div>
                </div>
                
                <div class="profile-card">
                    <h3>Change Password</h3>
                    <div class="profile-form">
                        <div class="form-group">
                            <label>Current Password</label>
                            <input type="password" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>New Password</label>
                            <input type="password" class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Confirm New Password</label>
                            <input type="password" class="form-input">
                        </div>
                        <button class="btn btn-primary">Change Password</button>
                    </div>
                </div>
            </div>
        `
    },
    'logout': {
        title: 'Logout',
        content: `
            <div class="logout-container">
                <div class="logout-card">
                    <i class="fas fa-sign-out-alt"></i>
                    <h2>Logout</h2>
                    <p>Are you sure you want to logout from the Chatbot Management System?</p>
                    <div class="logout-actions">
                        <button class="btn btn-secondary" onclick="navigateToPage('dashboard')">Cancel</button>
                        <button class="btn btn-primary" onclick="performLogout()">Logout</button>
                    </div>
                </div>
            </div>
        `
    }
};

// Additional CSS for new components
const additionalStyles = `
    .personas-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
    }
    
    .persona-card {
        background-color: var(--card-color);
        border-radius: var(--radius);
        padding: 20px;
        box-shadow: var(--shadow);
        border: 1px solid var(--border-color);
    }
    
    .persona-header {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 15px;
    }
    
    .persona-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 24px;
        font-weight: bold;
    }
    
    .persona-info h3 {
        margin: 0;
        font-size: 18px;
    }
    
    .persona-info p {
        margin: 5px 0 0;
        color: var(--text-light);
        font-size: 14px;
    }
    
    .persona-details {
        margin: 15px 0;
        font-size: 14px;
    }
    
    .persona-details p {
        margin: 5px 0;
    }
    
    .persona-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
    }
    
    .subscribers-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        margin-bottom: 25px;
    }
    
    .date-filter {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .filter-input {
        padding: 8px 12px;
        border: 1px solid var(--border-color);
        border-radius: var(--radius);
    }
    
    .settings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
        gap: 25px;
    }
    
    .settings-card {
        background-color: var(--card-color);
        border-radius: var(--radius);
        padding: 25px;
        box-shadow: var(--shadow);
    }
    
    .settings-card h3 {
        margin-bottom: 20px;
        color: var(--text-color);
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .settings-form {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    
    .form-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    
    .form-group.checkbox {
        flex-direction: row;
        align-items: center;
        gap: 10px;
    }
    
    .form-group label {
        font-weight: 500;
        color: var(--text-color);
    }
    
    .form-input {
        padding: 12px 15px;
        border: 1px solid var(--border-color);
        border-radius: var(--radius);
        font-size: 14px;
        transition: border-color 0.2s;
    }
    
    .form-input:focus {
        outline: none;
        border-color: var(--primary-color);
    }
    
    textarea.form-input {
        min-height: 100px;
        resize: vertical;
    }
    
    .profile-container {
        display: flex;
        flex-direction: column;
        gap: 25px;
    }
    
    .profile-card {
        background-color: var(--card-color);
        border-radius: var(--radius);
        padding: 30px;
        box-shadow: var(--shadow);
    }
    
    .profile-header {
        display: flex;
        align-items: center;
        gap: 25px;
        margin-bottom: 30px;
    }
    
    .profile-avatar-large {
        width: 100px;
        height: 100px;
        border-radius: 50%;
        background-color: var(--primary-color);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 36px;
        font-weight: bold;
    }
    
    .profile-info h2 {
        margin: 0;
        font-size: 24px;
    }
    
    .profile-info p {
        margin: 5px 0;
        color: var(--text-light);
    }
    
    .profile-email {
        color: var(--primary-color) !important;
        font-weight: 500;
    }
    
    .logout-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 60vh;
    }
    
    .logout-card {
        background-color: var(--card-color);
        border-radius: var(--radius);
        padding: 50px;
        box-shadow: var(--shadow);
        text-align: center;
        max-width: 400px;
        width: 100%;
    }
    
    .logout-card i {
        font-size: 64px;
        color: var(--primary-color);
        margin-bottom: 20px;
    }
    
    .logout-card h2 {
        margin: 0 0 15px;
        color: var(--text-color);
    }
    
    .logout-card p {
        color: var(--text-light);
        margin-bottom: 30px;
    }
    
    .logout-actions {
        display: flex;
        gap: 15px;
        justify-content: center;
    }
`;

// Function to navigate between pages
function navigateToPage(pageId) {
    // Hide all page contents
    const allPageContents = document.querySelectorAll('.content-area');
    allPageContents.forEach(content => {
        content.style.display = 'none';
    });
    
    // Show the selected page
    const pageContent = document.getElementById(pageId + '-content');
    if (pageContent) {
        pageContent.style.display = 'block';
        
        // Update header title
        const headerTitle = pageContent.querySelector('.header-title');
        if (headerTitle) {
            headerTitle.textContent = pageTemplates[pageId]?.title || pageId.replace('-', ' ');
        }
    } else {
        // Create page content if it doesn't exist
        createPageContent(pageId);
    }
    
    // Update active navigation link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
        }
    });
}

// Function to create page content dynamically
function createPageContent(pageId) {
    const template = pageTemplates[pageId];
    if (!template) return;
    
    // Get user info
    const userStr = localStorage.getItem('chatbot_admin_user');
    let userName = 'Admin User';
    let userRole = 'Chatbot Administrator';
    let userInitials = 'AU';
    
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            userName = user.fullName || user.email || 'Admin User';
            userRole = user.role === 'admin' ? 'Chatbot Administrator' : user.role;
            userInitials = getInitials(userName);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    // Hide all existing content areas
    const allPageContents = document.querySelectorAll('.content-area');
    allPageContents.forEach(content => {
        content.style.display = 'none';
    });
    
    // Create new content area
    const contentArea = document.createElement('div');
    contentArea.className = 'content-area';
    contentArea.id = pageId + '-content';
    
    contentArea.innerHTML = `
        <div class="header">
            <h1 class="header-title">${template.title}</h1>
            <div class="user-info">
                <div class="user-details">
                    <div class="user-name">${userName}</div>
                    <div class="user-role">${userRole}</div>
                </div>
                <div class="user-avatar">${userInitials}</div>
            </div>
        </div>
        ${template.content}
    `;
    
    document.body.appendChild(contentArea);
}

// Modal functionality
function openModal(modalType) {
    if (modalType === 'active-users') {
        document.getElementById('active-users-modal').style.display = 'flex';
    } else if (modalType === 'system-status') {
        document.getElementById('system-status-modal').style.display = 'flex';
    }
    // Add other modal types here as needed
}

function closeModal(modalType) {
    if (modalType === 'active-users') {
        document.getElementById('active-users-modal').style.display = 'none';
    } else if (modalType === 'system-status') {
        document.getElementById('system-status-modal').style.display = 'none';
    }
    // Add other modal types here as needed
}

// Initialize navigation
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const pageId = this.getAttribute('data-page');
            const href = this.getAttribute('href');
            
            // If it has data-page attribute, handle internal navigation
            if (pageId) {
                e.preventDefault();
                
                // Special handling for logout
                if (pageId === 'logout') {
                    if (confirm('Are you sure you want to logout?')) {
                        performLogout();
                    }
                    return;
                }
                
                navigateToPage(pageId);
            }
            // If href is external (.html file), let it navigate normally
            // (don't preventDefault for external pages)
        });
    });
}

// Add additional styles to the document
function addAdditionalStyles() {
    const styleElement = document.createElement('style');
    styleElement.textContent = additionalStyles;
    document.head.appendChild(styleElement);
}

// Perform logout
function performLogout() {
    // Call logout API
    fetch('../../api/chatbot-auth.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'logout'
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Redirect to login page
            window.location.href = 'login.html';
        } else {
            console.error('Logout failed:', data.message);
            // Redirect anyway for safety
            window.location.href = 'login.html';
        }
    })
    .catch(error => {
        console.error('Logout error:', error);
        // Redirect anyway for safety
        window.location.href = 'login.html';
    });
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    addAdditionalStyles();
    
    // Update user info from session
    updateUserInfo();
    
    // Initialize live updates for dashboard
    initLiveUpdates();
    
    // Close modal when clicking outside
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal-overlay')) {
            event.target.style.display = 'none';
        }
    });
    
    // Add keyboard support for closing modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal-overlay');
            modals.forEach(modal => {
                modal.style.display = 'none';
            });
        }
    });
});

// Function to update user info in header
function updateUserInfo() {
    const userStr = localStorage.getItem('chatbot_admin_user');
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            // Update all user name instances
            const userNames = document.querySelectorAll('.user-name');
            userNames.forEach(element => {
                element.textContent = user.fullName || user.email || 'Admin User';
            });
            
            // Update all user role instances
            const userRoles = document.querySelectorAll('.user-role');
            userRoles.forEach(element => {
                element.textContent = user.role === 'admin' ? 'Chatbot Administrator' : user.role;
            });
            
            // Update avatar initials
            const userAvatars = document.querySelectorAll('.user-avatar');
            const initials = getInitials(user.fullName || user.email || 'Admin User');
            userAvatars.forEach(element => {
                element.textContent = initials;
            });
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
}

// Helper function to get initials from name
function getInitials(name) {
    const nameParts = name.split(' ');
    if (nameParts.length >= 2) {
        return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    } else if (nameParts.length === 1) {
        return nameParts[0].substring(0, 2).toUpperCase();
    }
    return 'AU';
}

// Live updates functions (for dashboard)
function updateActiveUsers() {
    const activeUsersElement = document.querySelector('.card:nth-child(2) .card-value');
    if (activeUsersElement) {
        const currentCount = parseInt(activeUsersElement.textContent.replace(/,/g, ''));
        const change = Math.floor(Math.random() * 21) - 10;
        const newCount = Math.max(2400, currentCount + change);
        activeUsersElement.textContent = newCount.toLocaleString();
    }
}

function updateConversations() {
    const conversationsElement = document.querySelector('.card:nth-child(1) .card-value');
    if (conversationsElement) {
        const currentCount = parseInt(conversationsElement.textContent.replace(/,/g, ''));
        const newCount = currentCount + Math.floor(Math.random() * 5) + 1;
        conversationsElement.textContent = newCount.toLocaleString();
    }
}

function updatePerformance() {
    const performanceElement = document.querySelector('.card:nth-child(3) .card-value');
    if (performanceElement) {
        const currentValue = parseFloat(performanceElement.textContent.replace('%', ''));
        const change = (Math.random() * 0.5) - 0.25;
        const newValue = Math.min(99.9, Math.max(90, currentValue + change));
        performanceElement.textContent = newValue.toFixed(1) + '%';
    }
}

function initLiveUpdates() {
    // Update counts immediately
    updateActiveUsers();
    updateConversations();
    updatePerformance();
    
    // Set intervals for live updates (only for dashboard)
    setInterval(updateActiveUsers, 10000);
    setInterval(updateConversations, 15000);
    setInterval(updatePerformance, 20000);
}