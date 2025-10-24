document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const rememberCheckbox = document.getElementById('remember');
    
    // Check for remembered user
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        document.getElementById('user_name').value = rememberedUser;
        rememberCheckbox.checked = true;
    }
    
    // Form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('user_name').value;
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            showNotification('Please fill in all fields', 'error');
            return;
        }
        
        // Store username if "Remember me" is checked
        if (rememberCheckbox.checked) {
            localStorage.setItem('rememberedUser', username);
        } else {
            localStorage.removeItem('rememberedUser');
        }
        
        // Check if admin (simple check for demo purposes)
        const isAdmin = username.toLowerCase() === 'admin';
        
        // Store user info
        localStorage.setItem('currentUser', JSON.stringify({
            username,
            isAdmin
        }));
        
        showNotification('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            // Redirect based on user type
            window.location.href = isAdmin ? 
                '../page/owner_dashboard.html' : 
                '../page/project.html';
        }, 1500);
    });
    
    // Notification function
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                             type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
});