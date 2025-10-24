document.addEventListener('DOMContentLoaded', function() {
    const supportForm = document.getElementById('supportForm');
    const reviewForm = document.getElementById('reviewForm');
    const faqItems = document.querySelectorAll('.faq-item');
    let reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    
    // Load reviews
    loadReviews();
    
    // FAQ accordion functionality
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Close all other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
    
    // Support form submission
    supportForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value;
        
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        // In a real app, this would send to a server
        showNotification('Your message has been sent. We\'ll get back to you soon!', 'success');
        supportForm.reset();
    });
    
    // Review form submission
    reviewForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('reviewName').value;
        const rating = parseInt(document.getElementById('reviewRating').value);
        const text = document.getElementById('reviewText').value;
        
        if (!name || !rating || !text) {
            showNotification('Please fill in all fields and provide a rating', 'error');
            return;
        }
        
        // Add new review
        const newReview = {
            name,
            rating,
            text,
            date: new Date().toLocaleDateString()
        };
        
        reviews.push(newReview);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        
        // Reload reviews
        loadReviews();
        
        // Reset form
        reviewForm.reset();
        resetRatingStars();
        
        showNotification('Thank you for your review!', 'success');
    });
    
    // Rating stars interaction
    const stars = document.querySelectorAll('.rating-input i');
    const ratingInput = document.getElementById('reviewRating');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            setRatingStars(rating);
        });
        
        star.addEventListener('mouseover', function() {
            const hoverRating = parseInt(this.dataset.rating);
            highlightStars(hoverRating);
        });
        
        star.addEventListener('mouseout', function() {
            const currentRating = parseInt(ratingInput.value);
            highlightStars(currentRating);
        });
    });
    
    function setRatingStars(rating) {
        ratingInput.value = rating;
        highlightStars(rating);
    }
    
    function highlightStars(rating) {
        stars.forEach(star => {
            const starRating = parseInt(star.dataset.rating);
            star.classList.toggle('active', starRating <= rating);
        });
    }
    
    function resetRatingStars() {
        ratingInput.value = '0';
        stars.forEach(star => star.classList.remove('active'));
    }
    
    // Load reviews function
    function loadReviews() {
        const reviewList = document.getElementById('reviewList');
        reviewList.innerHTML = '';
        
        if (reviews.length === 0) {
            reviewList.innerHTML = `
                <div class="no-reviews">
                    <i class="fas fa-comment-slash"></i>
                    <p>No reviews yet. Be the first to review!</p>
                </div>
            `;
            return;
        }
        
        reviews.slice().reverse().forEach(review => {
            const reviewItem = document.createElement('div');
            reviewItem.className = 'review-item';
            
            // Create star rating
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                starsHtml += `<i class="fas ${i <= review.rating ? 'fa-star' : 'fa-star-half-alt'}"></i>`;
            }
            
            reviewItem.innerHTML = `
                <div class="review-header">
                    <div class="reviewer">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(review.name)}&background=random" alt="${review.name}">
                        <div class="reviewer-info">
                            <h3>${review.name}</h3>
                            <div class="rating">
                                ${starsHtml}
                                <span>${review.rating.toFixed(1)}</span>
                            </div>
                        </div>
                    </div>
                    <div class="review-date">
                        ${review.date}
                    </div>
                </div>
                <div class="review-content">
                    <p>${review.text}</p>
                </div>
            `;
            
            reviewList.appendChild(reviewItem);
        });
    }
    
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