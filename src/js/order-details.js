document.addEventListener('DOMContentLoaded', function() {
    const orderId = new URLSearchParams(window.location.search).get('orderId');
    if (!orderId) window.location.href = 'project.html';
    
    loadOrderDetails(orderId);
    
    // Check for status updates every 5 seconds
    setInterval(() => checkStatusUpdate(orderId), 5000);
});

function loadOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders'));
    const order = orders[orderId];
    
    if (!order) {
        window.location.href = 'project.html';
        return;
    }
    
    // Display order details
    document.getElementById('orderId').textContent = orderId;
    document.getElementById('orderStatus').textContent = order.status;
    document.getElementById('orderStatus').className = `status-${order.status}`;
    document.getElementById('orderTotal').textContent = `₹${order.total.toFixed(2)}`;
    document.getElementById('deliveryTime').textContent = order.deliveryTime;
    
    // Display items
    const itemsList = document.getElementById('orderItems');
    itemsList.innerHTML = '';
    
    order.items.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.name}</span>
            <span>${item.quantity} x ₹${item.price}</span>
            <span>₹${(item.quantity * item.price).toFixed(2)}</span>
        `;
        itemsList.appendChild(li);
    });
}

function checkStatusUpdate(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders'));
    const order = orders[orderId];
    const currentStatus = document.getElementById('orderStatus').textContent;
    
    if (order && order.status !== currentStatus) {
        // Status changed, update the display
        document.getElementById('orderStatus').textContent = order.status;
        document.getElementById('orderStatus').className = `status-${order.status}`;
        
        // Show notification
        showNotification(`Order status updated to ${order.status}`, 'info');
    }
}