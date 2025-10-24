document.addEventListener('DOMContentLoaded', function() {
    // Sidebar toggle functionality for mobile
    const sidebar = document.querySelector('.sidebar');
    const mobileMenuBtn = document.createElement('div');
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    document.querySelector('.main-header').prepend(mobileMenuBtn);

    mobileMenuBtn.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768 && !sidebar.contains(e.target) && e.target !== mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });

    // Active menu item highlighting
    const navItems = document.querySelectorAll('.sidebar-nav li');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Hide all sections first
            document.querySelectorAll('.content-section').forEach(section => {
                section.style.display = 'none';
            });
            
            // Show the corresponding section
            const sectionId = this.querySelector('a').getAttribute('href').substring(1);
            if (sectionId) {
                document.getElementById(sectionId).style.display = 'block';
            }
        });
    });

    // Notification bell functionality
    const notificationIcon = document.querySelector('.notification-icon');
    const notificationBadge = document.querySelector('.notification-badge');
    
    if (notificationIcon) {
        notificationIcon.addEventListener('click', function() {
            // Mark notifications as read
            notificationBadge.style.display = 'none';
            
            // Show notifications dropdown (you would implement this)
            toggleNotificationsDropdown();
        });
    }

    // Logout confirmation
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            if (!confirm('Are you sure you want to logout?')) {
                e.preventDefault();
            }
        });
    }

    // Responsive behavior
    function handleResponsive() {
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
            mobileMenuBtn.style.display = 'block';
        } else {
            sidebar.classList.add('active');
            mobileMenuBtn.style.display = 'none';
        }
    }

    window.addEventListener('resize', handleResponsive);
    handleResponsive();
});

// Helper function for notifications dropdown
function toggleNotificationsDropdown() {
    const dropdown = document.querySelector('.notifications-dropdown');
    if (!dropdown) return;
    
    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}

// Make functions available globally if needed
window.toggleNotificationsDropdown = toggleNotificationsDropdown;