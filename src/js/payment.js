// Payment Processing System with Blue Tick Animation
document.addEventListener('DOMContentLoaded', function() {
    // Initialize payment page
    loadOrderSummary();
    setupPaymentMethods();
    setupPaymentButton();
});

function loadOrderSummary() {
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    if (!pendingOrder) {
        showNotification('No order found. Redirecting to menu...', 'error');
        setTimeout(() => {
            window.location.href = '../page/project.html';
        }, 2000);
        return;
    }

    // Display order items
    const orderItems = document.getElementById('orderItems');
    orderItems.innerHTML = '';
    
    pendingOrder.items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'summary-item';
        itemElement.innerHTML = `
            <span>${item.name}</span>
            <span>₹${item.price} x ${item.quantity}</span>
            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
        `;
        orderItems.appendChild(itemElement);
    });

    // Update totals
    document.getElementById('subtotalAmount').textContent = `₹${pendingOrder.subtotal.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `₹${pendingOrder.tax.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `₹${pendingOrder.total.toFixed(2)}`;
}

function setupPaymentMethods() {
    const paymentMethods = document.querySelectorAll('.payment-method');
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            const paymentType = this.querySelector('input').id;
            selectPaymentMethod(paymentType);
        });
    });
    selectPaymentMethod('upi'); // Default selection
}

function selectPaymentMethod(paymentType) {
    // Update UI for selected method
    document.querySelectorAll('.payment-method').forEach(m => {
        m.classList.remove('active');
    });
    document.getElementById(paymentType).parentElement.parentElement.classList.add('active');
    
    // Show corresponding payment details
    document.querySelectorAll('.payment-details > div').forEach(detail => {
        detail.classList.remove('active');
    });
    document.getElementById(`${paymentType}Details`).classList.add('active');
}

function setupPaymentButton() {
    const payBtn = document.getElementById('completePaymentBtn');
    payBtn.addEventListener('click', processPayment);
}

// ... (keep all existing payment.js code until processPayment function)

function processPayment() {
    const payBtn = document.getElementById('completePaymentBtn');
    payBtn.disabled = true;
    
    // Get selected payment method
    const selectedPayment = document.querySelector('.payment-method.active input').id;
    
    // Validate payment details based on method
    if (!validatePaymentDetails(selectedPayment)) {
        resetPaymentButton();
        return;
    }
    
    // Get pending order
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    if (!pendingOrder) {
        showNotification('Order data missing. Please try again.', 'error');
        resetPaymentButton();
        return;
    }
    
    // Add payment method to order
    pendingOrder.paymentMethod = selectedPayment;
    localStorage.setItem('pendingOrder', JSON.stringify(pendingOrder));
    
    // Redirect to confirmation page
    window.location.href = '../page/confirmation.html';
}

// ... (keep rest of payment.js the same)
function animateTick() {
    const tickStem = document.querySelector('.tick-stem');
    const tickKick = document.querySelector('.tick-kick');
    
    // Reset any previous animations
    tickStem.style.animation = 'none';
    tickKick.style.animation = 'none';
    void tickStem.offsetWidth; // Trigger reflow
    void tickKick.offsetWidth; // Trigger reflow
    
    // Apply animations
    tickStem.style.animation = 'drawStem 0.5s ease-out forwards';
    tickKick.style.animation = 'drawKick 0.5s ease-out 0.5s forwards';
}

function validatePaymentDetails(paymentMethod) {
    switch(paymentMethod) {
        case 'upi':
            const upiId = document.getElementById('upiId').value;
            if (!upiId || !/^[\w.-]+@[\w]+$/.test(upiId)) {
                showNotification('Please enter a valid UPI ID', 'error');
                return false;
            }
            return true;
            
        case 'card':
            const cardNumber = document.getElementById('cardNumber').value;
            const cardExpiry = document.getElementById('cardExpiry').value;
            const cardCvv = document.getElementById('cardCvv').value;
            const cardName = document.getElementById('cardName').value;
            
            if (!cardNumber || !/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
                showNotification('Please enter a valid 16-digit card number', 'error');
                return false;
            }
            
            if (!cardExpiry || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
                showNotification('Please enter a valid expiry date (MM/YY)', 'error');
                return false;
            }
            
            if (!cardCvv || !/^\d{3,4}$/.test(cardCvv)) {
                showNotification('Please enter a valid CVV (3 or 4 digits)', 'error');
                return false;
            }
            
            if (!cardName) {
                showNotification('Please enter cardholder name', 'error');
                return false;
            }
            
            return true;
            
        case 'netbanking':
            const bankSelect = document.getElementById('bankSelect').value;
            if (!bankSelect) {
                showNotification('Please select your bank', 'error');
                return false;
            }
            return true;
            
        case 'cod':
            return true; // No validation needed for COD
            
        default:
            return false;
    }
}

function saveOrderToStorage(order) {
    // Save to user orders
    const userOrders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    userOrders.push(order);
    localStorage.setItem('ssm_canteen_orders', JSON.stringify(userOrders));
    
    // Save to admin orders (simulated separate storage)
    const adminOrders = JSON.parse(localStorage.getItem('ssm_canteen_admin_orders')) || [];
    adminOrders.push(order);
    localStorage.setItem('ssm_canteen_admin_orders', JSON.stringify(adminOrders));
}

function resetPaymentButton() {
    const payBtn = document.getElementById('completePaymentBtn');
    payBtn.disabled = false;
    payBtn.innerHTML = 'Complete Payment <i class="fas fa-arrow-right"></i>';
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Make functions available globally
window.selectPayment = selectPaymentMethod;