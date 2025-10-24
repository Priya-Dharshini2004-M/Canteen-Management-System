document.addEventListener('DOMContentLoaded', function() {
    // Get order data from localStorage
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    
    if (!pendingOrder) {
        // If no order data, redirect back to menu
        window.location.href = '../page/project.html';
        return;
    }

    // Generate order token after animation completes (1.5 seconds)
    setTimeout(() => {
        generateOrderToken(pendingOrder);
    }, 1500);
});

// In confirmation.js - the generateOrderToken function is already correct
function generateOrderToken(pendingOrder) {
    // Generate random order token
    const token = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    
    // Display the token
    document.getElementById('orderToken').textContent = `Order #${token}`;
    
    // Create complete order object
    const order = {
        token,
        items: pendingOrder.items,
        subtotal: pendingOrder.subtotal,
        tax: pendingOrder.tax,
        total: pendingOrder.total,
        deliveryTime: pendingOrder.deliveryTime,
        notes: pendingOrder.notes,
        status: 'pending',
        date: new Date().toISOString(),
        paymentMethod: pendingOrder.paymentMethod || 'cod',
        customer: JSON.parse(localStorage.getItem('currentUser'))?.username || 'Guest'
    };
    
    // Save order to storage
    saveOrderToStorage(order);
    
    // Clear temporary data
    localStorage.removeItem('pendingOrder');
    
    // Display order summary
    displayOrderSummary(order);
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

function displayOrderSummary(order) {
    const orderSummary = document.getElementById('orderSummary');
    
    let itemsHTML = '<h3>Order Summary</h3>';
    order.items.forEach(item => {
        itemsHTML += `
            <div class="order-item">
                <span>${item.name} (${item.quantity}x)</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    itemsHTML += `
        <div class="order-total">
            <span>Total Amount:</span>
            <span>₹${order.total.toFixed(2)}</span>
        </div>
        <div class="delivery-time">
            <span>Delivery Time:</span>
            <span>${order.deliveryTime}</span>
        </div>
    `;
    
    orderSummary.innerHTML = itemsHTML;
}