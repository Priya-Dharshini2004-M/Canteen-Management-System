// In both user and admin pages
if (!localStorage.getItem('orders')) {
    localStorage.setItem('orders', JSON.stringify({
        // Format:
        // orderId: {
        //   items: [],
        //   customer: '',
        //   status: 'pending',
        //   ...
        // }
    }));
}

// Cart and Orders Data
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    updateCart();
    loadOrders();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.querySelector('.search-input').addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        document.querySelectorAll('.food-card').forEach(card => {
            const name = card.querySelector('.food-name').textContent.toLowerCase();
            const desc = card.querySelector('.food-desc').textContent.toLowerCase();
            card.style.display = (name.includes(searchTerm) || desc.includes(searchTerm)) ? 'block' : 'none';
        });
    });

    // Category tabs
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const category = this.dataset.category;
            document.querySelectorAll('.food-card').forEach(card => {
                card.style.display = (category === 'all' || card.dataset.category === category) ? 'block' : 'none';
            });
        });
    });

    // Quick view buttons
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const foodCard = this.closest('.food-card');
            const foodId = foodCard.dataset.id;
            showQuickView(foodId);
        });
    });

    // Close modal
    document.querySelector('.close-modal').addEventListener('click', closeModal);
}

// Add to cart function
function addToCart(name, price, image, quantity = 1) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ name, price, image, quantity });
    }
    
    updateCart();
    showNotification(`${quantity} ${name} added to cart`, 'success');
}

// Update cart display
function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    const cartList = document.getElementById('cartList');
    const cartCount = document.querySelector('.cart-count');
    const subtotalPrice = document.getElementById('subtotalPrice');
    const taxAmount = document.getElementById('taxAmount');
    const totalPrice = document.getElementById('totalPrice');

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items
    if (cart.length === 0) {
        cartList.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Your cart is empty</p>
                <small>Add items to get started</small>
            </div>
        `;
    } else {
        cartList.innerHTML = '';
        cart.forEach((item, index) => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">₹${item.price}</div>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <button class="cart-item-btn" onclick="updateCartItem(${index}, ${item.quantity - 1})">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="cart-item-btn" onclick="updateCartItem(${index}, ${item.quantity + 1})">+</button>
                    <i class="fas fa-times remove-item" onclick="removeFromCart(${index})"></i>
                </div>
            `;
            cartList.appendChild(cartItem);
        });
    }

    // Update totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    subtotalPrice.textContent = `₹${subtotal.toFixed(2)}`;
    taxAmount.textContent = `₹${tax.toFixed(2)}`;
    totalPrice.textContent = `₹${total.toFixed(2)}`;
}

// Update cart item quantity
function updateCartItem(index, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(index);
        return;
    }
    
    cart[index].quantity = newQuantity;
    updateCart();
}

// Remove item from cart
function removeFromCart(index) {
    const removedItem = cart.splice(index, 1)[0];
    updateCart();
    showNotification(`${removedItem.name} removed from cart`, 'warning');
}

// Prepare order and redirect to payment page
function prepareOrder() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }

    const deliveryTime = document.getElementById('deliveryTime').value;
    if (!deliveryTime) {
        showNotification('Please select a delivery time', 'error');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    const notes = document.getElementById('notes').value;

    const pendingOrder = {
        items: [...cart],
        subtotal,
        tax,
        total,
        deliveryTime,
        notes
    };

    localStorage.setItem('pendingOrder', JSON.stringify(pendingOrder));
    window.location.href = '../page/payment.html';
}

// In project.js - Update the placeOrder function
function placeOrder(paymentMethod = 'cod') {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) return;

    const deliveryTime = document.getElementById('deliveryTime').value;
    const notes = document.getElementById('notes').value;
    const customer = JSON.parse(localStorage.getItem('currentUser'))?.username || 'Guest';

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    // Create order object - matching the owner dashboard structure
    const order = {
        token: 'ORD-' + Date.now().toString().slice(-6),
        items: [...cart],
        customerName: customer,
        subtotal: subtotal,
        tax: tax,
        total: total,
        date: new Date().toISOString(),
        deliveryTime: deliveryTime,
        notes: notes,
        paymentMethod: paymentMethod,
        status: 'pending' // 'pending', 'preparing', 'ready', 'completed'
    };

    // Get existing orders or initialize empty array
    const existingOrders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    
    // Add new order
    existingOrders.push(order);
    
    // Save back to localStorage
    localStorage.setItem('ssm_canteen_orders', JSON.stringify(existingOrders));
    
    // Clear cart
    localStorage.removeItem('cart');
    cart = [];
    updateCart();
    
    // Show confirmation
    showNotification(`Order #${order.token} placed successfully!`, 'success');
}

// In project.js - Update the loadOrders function
function loadOrders(statusFilter = 'all') {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const orderTable = document.getElementById('orderTable');
    orderTable.innerHTML = '';

    // Filter orders to only show current user's orders
    const customer = JSON.parse(localStorage.getItem('currentUser'))?.username || 'Guest';
    const customerOrders = orders.filter(order => order.customerName === customer);
    
    const filteredOrders = statusFilter === 'all' 
        ? customerOrders 
        : customerOrders.filter(order => order.status === statusFilter);

    if (filteredOrders.length === 0) {
        orderTable.innerHTML = `
            <tr class="no-orders">
                <td colspan="5">
                    <i class="fas fa-clipboard"></i>
                    <p>No ${statusFilter === 'all' ? '' : statusFilter} orders found</p>
                </td>
            </tr>
        `;
        return;
    }

    // Sort by newest first
    const sortedOrders = [...filteredOrders].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedOrders.forEach(order => {
        const row = document.createElement('tr');
        const itemsList = order.items.map(item => `${item.name} (${item.quantity}x)`).join(', ');
        const orderDate = new Date(order.date);
        const formattedTime = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        let statusClass = '';
        switch(order.status) {
            case 'pending': statusClass = 'status-pending'; break;
            case 'preparing': statusClass = 'status-preparing'; break;
            case 'ready': statusClass = 'status-ready'; break;
            case 'completed': statusClass = 'status-completed'; break;
        }
        
        row.innerHTML = `
            <td class="order-token">#${order.token}</td>
            <td>${itemsList}</td>
            <td>₹${order.total.toFixed(2)}</td>
            <td>${formattedTime}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
        `;
        
        // Add click event to token cell
        const tokenCell = row.querySelector('.order-token');
        tokenCell.style.cursor = 'pointer';
        tokenCell.style.color = '#3498db';
        tokenCell.addEventListener('click', () => showOrderReceipt(order.token));
        
        orderTable.appendChild(row);
    });
}

// Add this to the setupEventListeners function in project.js
document.querySelectorAll('.status-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.status-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        loadOrders(this.dataset.status);
    });
});

// Update the refreshOrders function
function refreshOrders() {
    const activeTab = document.querySelector('.status-tab.active');
    loadOrders(activeTab ? activeTab.dataset.status : 'all');
    showNotification('Orders refreshed', 'info');
}

// Make refreshOrders available globally
window.refreshOrders = refreshOrders;


function showOrderConfirmation(orderId) {
    // Redirect to confirmation page or show modal
    window.location.href = `confirmation.html?orderId=${orderId}`;
}

// In project.js - Update the loadOrders function
function loadOrders(statusFilter = 'all') {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const orderTable = document.getElementById('orderTable');
    orderTable.innerHTML = '';

    const filteredOrders = statusFilter === 'all' 
        ? orders 
        : orders.filter(order => order.status === statusFilter);

    if (filteredOrders.length === 0) {
        orderTable.innerHTML = `
            <tr class="no-orders">
                <td colspan="5">
                    <i class="fas fa-clipboard"></i>
                    <p>No ${statusFilter === 'all' ? '' : statusFilter} orders found</p>
                </td>
            </tr>
        `;
        return;
    }

    // Sort by newest first
    const sortedOrders = [...filteredOrders].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedOrders.forEach(order => {
        const row = document.createElement('tr');
        const itemsList = order.items.map(item => `${item.name} (${item.quantity}x)`).join(', ');
        const orderDate = new Date(order.date);
        const formattedTime = orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        let statusClass = '';
        switch(order.status) {
            case 'pending': statusClass = 'status-pending'; break;
            case 'preparing': statusClass = 'status-preparing'; break;
            case 'ready': statusClass = 'status-ready'; break;
            case 'completed': statusClass = 'status-completed'; break;
        }
        
        row.innerHTML = `
            <td class="order-token">#${order.token}</td>
            <td>${itemsList}</td>
            <td>₹${order.total.toFixed(2)}</td>
            <td>${formattedTime}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
        `;
        
        // Add click event to token cell
        const tokenCell = row.querySelector('.order-token');
        tokenCell.style.cursor = 'pointer';
        tokenCell.style.color = '#3498db';
        tokenCell.addEventListener('click', () => showOrderReceipt(order.token));
        
        orderTable.appendChild(row);
    });
}

// Show order receipt
function showOrderReceipt(token) {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const order = orders.find(o => o.token === token);
    if (!order) return;

    const receiptHTML = `
        <div class="receipt-modal">
            <div class="receipt-content">
                <div class="receipt-header">
                    <h2>Order Receipt #${order.token}</h2>
                    <button class="close-receipt">&times;</button>
                </div>
                <div class="receipt-body">
                    <div class="receipt-info">
                        <p><strong>Order Time:</strong> ${new Date(order.date).toLocaleString()}</p>
                        <p><strong>Delivery Time:</strong> ${order.deliveryTime}</p>
                        <p><strong>Status:</strong> <span class="status-badge ${getStatusClass(order.status)}">${order.status}</span></p>
                        <p><strong>Payment Method:</strong> ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 
                          order.paymentMethod === 'upi' ? 'UPI Payment' : 
                          order.paymentMethod === 'card' ? 'Credit/Debit Card' : 'Net Banking'}</p>
                    </div>
                    
                    <div class="receipt-items">
                        <h3>Items Ordered</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${order.items.map(item => `
                                    <tr>
                                        <td>${item.name}</td>
                                        <td>${item.quantity}</td>
                                        <td>₹${item.price}</td>
                                        <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="receipt-totals">
                        <div class="total-row">
                            <span>Subtotal:</span>
                            <span>₹${order.subtotal.toFixed(2)}</span>
                        </div>
                        <div class="total-row">
                            <span>Tax (5%):</span>
                            <span>₹${order.tax.toFixed(2)}</span>
                        </div>
                        <div class="total-row grand-total">
                            <span>Total:</span>
                            <span>₹${order.total.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    ${order.notes ? `
                    <div class="receipt-notes">
                        <h4>Special Instructions:</h4>
                        <p>${order.notes}</p>
                    </div>
                    ` : ''}
                </div>
                <div class="receipt-footer">
                    <button class="print-btn" onclick="window.print()">
                        <i class="fas fa-print"></i> Print Receipt
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add to DOM
    const receiptDiv = document.createElement('div');
    receiptDiv.innerHTML = receiptHTML;
    document.body.appendChild(receiptDiv);

    // Add close functionality
    receiptDiv.querySelector('.close-receipt').addEventListener('click', () => {
        receiptDiv.remove();
    });

    // Close when clicking outside
    receiptDiv.addEventListener('click', (e) => {
        if (e.target === receiptDiv) {
            receiptDiv.remove();
        }
    });
}

function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'status-pending';
        case 'preparing': return 'status-preparing';
        case 'ready': return 'status-ready';
        case 'completed': return 'status-completed';
        default: return '';
    }
}

// Quick view modal functions
function showQuickView(foodId) {
    const foodCard = document.querySelector(`.food-card[data-id="${foodId}"]`);
    if (!foodCard) return;

    const foodName = foodCard.querySelector('.food-name').textContent;
    const foodDesc = foodCard.querySelector('.food-desc').textContent;
    const foodPrice = foodCard.querySelector('.food-price').textContent;
    const foodImg = foodCard.querySelector('.food-img').src;
    const foodRating = foodCard.querySelector('.food-rating').textContent;
    const foodTime = foodCard.querySelector('.food-time').textContent;
    const isVeg = foodCard.querySelector('.veg-nonveg-icon').classList.contains('veg');

    document.getElementById('modalFoodName').textContent = foodName;
    document.getElementById('modalFoodDesc').textContent = foodDesc;
    document.getElementById('modalPrice').textContent = foodPrice;
    document.getElementById('modalFoodImg').src = foodImg;
    document.getElementById('modalRating').textContent = foodRating;
    document.getElementById('modalTime').textContent = foodTime;

    const modalVegIcon = document.getElementById('modalVegIcon');
    modalVegIcon.className = 'modal-veg-icon ' + (isVeg ? 'veg' : 'nonveg');
    modalVegIcon.innerHTML = '<i class="fas fa-dot-circle"></i>';

    document.getElementById('quickViewModal').classList.add('active');
}

function closeModal() {
    document.getElementById('quickViewModal').classList.remove('active');
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 
                         type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;
    
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Make functions available globally
window.addToCart = addToCart;
window.updateCartItem = updateCartItem;
window.removeFromCart = removeFromCart;
window.prepareOrder = prepareOrder;
window.placeOrder = placeOrder;
window.closeModal = closeModal;
window.showOrderReceipt = showOrderReceipt;