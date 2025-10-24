document.addEventListener('DOMContentLoaded', function() {
    // Animate features on scroll
    const animateFeatures = function() {
        const features = document.querySelectorAll('.feature');
        const windowHeight = window.innerHeight;
        
        features.forEach((feature, index) => {
            const featurePosition = feature.getBoundingClientRect().top;
            const animationDelay = index * 0.2;
            
            if (featurePosition < windowHeight - 100) {
                setTimeout(() => {
                    feature.style.opacity = '1';
                    feature.style.transform = 'translateY(0)';
                }, animationDelay * 1000);
            }
        });
    };
    
    // Initialize animation
    animateFeatures();
    
    // Add scroll event listener
    window.addEventListener('scroll', animateFeatures);
    
    // Add click effect to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mousedown', function() {
            this.style.transform = 'translateY(1px)';
        });
        
        button.addEventListener('mouseup', function() {
            this.style.transform = 'translateY(-3px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
});