// Initialize the owner dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Initialize data if not exists
    if (!localStorage.getItem('ssm_canteen_food_items')) {
        const defaultFoodItems = [
            {
                id: 1,
                name: "Chicken Noodles",
                category: "lunch",
                price: 80,
                description: "Stir-fried noodles with tender chicken pieces and fresh vegetables",
                type: "nonveg",
                image: "../src/image/CN.jpg",
                tags: ["popular"]
            },
            {
                id: 2,
                name: "Veg Fried Rice",
                category: "lunch",
                price: 50,
                description: "Flavorful rice stir-fried with fresh seasonal vegetables",
                type: "veg",
                image: "../src/image/VFR.jpg"
            },
            {
                id: 3,
                name: "Chicken 65",
                category: "lunch",
                price: 50,
                description: "Deep-fried spicy chicken chunks with flavorful spices",
                type: "nonveg",
                image: "../src/image/65.jpg",
                tags: ["spicy"]
            },
            {
                id: 4,
                name: "Dosa",
                category: "breakfast",
                price: 40,
                description: "Crispy rice crepe stuffed with spiced potato filling",
                type: "veg",
                image: "../src/image/dosa.jpg"
            },
            {
                id: 5,
                name: "Puffs",
                category: "snacks",
                price: 20,
                description: "Crispy pastry with spiced potato and peas filling",
                type: "veg",
                image: "../src/image/puffs.jpg"
            },
            {
                id: 6,
                name: "Tea",
                category: "drinks",
                price: 10,
                description: "Refreshing Drink",
                type: "veg",
                image: "../src/image/tea.webp",
                tags: ["new"]
            }
        ];
        localStorage.setItem('ssm_canteen_food_items', JSON.stringify(defaultFoodItems));
    }

    // Load default view (dashboard)
    loadDashboard();
    setupEventListeners();
});

function setupEventListeners() {
    // Navigation tabs
    document.getElementById('foodManagementTab').addEventListener('click', function(e) {
        e.preventDefault();
        loadFoodManagement();
    });
    
    document.getElementById('analyticsTab').addEventListener('click', function(e) {
        e.preventDefault();
        loadAnalytics();
    });
    
    // Status tab filtering
    document.querySelectorAll('.status-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.status-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            loadOrders(this.dataset.status);
        });
    });
    
    // Food category filtering
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            loadFoodItems(this.dataset.category);
        });
    });
    
    // Order search functionality
    document.getElementById('orderSearch').addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = document.querySelectorAll('#ordersTable tr:not(.no-orders)');
        
        rows.forEach(row => {
            const token = row.querySelector('.order-token').textContent.toLowerCase();
            const customer = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
            const items = row.querySelector('td:nth-child(3)').textContent.toLowerCase();
            
            row.style.display = (token.includes(searchTerm)) || 
                               customer.includes(searchTerm) || 
                               items.includes(searchTerm) ? '' : 'none';
        });
    });
}

// Load dashboard view
function loadDashboard() {
    document.getElementById('dashboardSection').classList.remove('hidden');
    document.getElementById('foodManagementSection').classList.add('hidden');
    document.getElementById('analyticsSection').classList.add('hidden');
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector('.nav-menu li:nth-child(1)').classList.add('active');
    
    loadOrders();
}

// Load food management view
function loadFoodManagement() {
    document.getElementById('dashboardSection').classList.add('hidden');
    document.getElementById('foodManagementSection').classList.remove('hidden');
    document.getElementById('analyticsSection').classList.add('hidden');
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector('.nav-menu li:nth-child(2)').classList.add('active');
    
    loadFoodItems('all');
}

// Load analytics view
function loadAnalytics() {
    document.getElementById('dashboardSection').classList.add('hidden');
    document.getElementById('foodManagementSection').classList.add('hidden');
    document.getElementById('analyticsSection').classList.remove('hidden');
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector('.nav-menu li:nth-child(3)').classList.add('active');
    
    updateAnalytics();
}

// Load orders from localStorage and display them
function loadOrders(statusFilter = 'all') {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const ordersTable = document.getElementById('ordersTable');
    ordersTable.innerHTML = '';
    
    // Filter orders based on status
    const filteredOrders = statusFilter === 'all' 
        ? orders 
        : orders.filter(order => order.status === statusFilter);
    
    // Update summary cards
    updateSummaryCards(orders);
    
    if (filteredOrders.length === 0) {
        ordersTable.innerHTML = `
            <tr class="no-orders">
                <td colspan="8">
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
            <td>${order.customerName}</td>
            <td>${itemsList}</td>
            <td>₹${order.total.toFixed(2)}</td>
            <td>${formattedTime}</td>
            <td>${order.deliveryTime}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
            <td>
                <button class="action-btn view" onclick="showOrderDetails('${order.token}')">
                    <i class="fas fa-eye"></i> View
                </button>
                ${order.status === 'pending' ? `
                <button class="action-btn prepare" onclick="updateOrderStatus('${order.token}', 'preparing')">
                    <i class="fas fa-utensils"></i> Prepare
                </button>
                ` : ''}
                ${order.status === 'preparing' ? `
                <button class="action-btn ready" onclick="updateOrderStatus('${order.token}', 'ready')">
                    <i class="fas fa-check"></i> Ready
                </button>
                ` : ''}
                ${order.status === 'ready' ? `
                <button class="action-btn complete" onclick="updateOrderStatus('${order.token}', 'completed')">
                    <i class="fas fa-clipboard-check"></i> Complete
                </button>
                ` : ''}
            </td>
        `;
        
        ordersTable.appendChild(row);
    });
}

// Update the summary cards with order counts
function updateSummaryCards(orders) {
    const pendingCount = orders.filter(order => order.status === 'pending').length;
    const preparingCount = orders.filter(order => order.status === 'preparing').length;
    const readyCount = orders.filter(order => order.status === 'ready').length;
    const completedCount = orders.filter(order => order.status === 'completed').length;
    
    // Calculate today's revenue
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = orders
        .filter(order => order.date.includes(today))
        .reduce((sum, order) => sum + order.total, 0);
    
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('preparingCount').textContent = preparingCount;
    document.getElementById('readyCount').textContent = readyCount;
    document.getElementById('completedCount').textContent = completedCount;
    document.getElementById('revenueCount').textContent = `₹${todayRevenue.toFixed(2)}`;
}

// Update order status (pending -> preparing -> ready -> completed)
function updateOrderStatus(token, newStatus) {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const orderIndex = orders.findIndex(order => order.token === token);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('ssm_canteen_orders', JSON.stringify(orders));
        
        // Refresh the display
        const activeTab = document.querySelector('.status-tab.active');
        loadOrders(activeTab ? activeTab.dataset.status : 'all');
        
        showNotification(`Order #${token} status updated to ${newStatus}`, 'success');
        
        // If we're in the order details modal, update it
        if (document.getElementById('orderDetailsModal').classList.contains('active')) {
            showOrderDetails(token);
        }
    }
}

// Show detailed view of an order
function showOrderDetails(token) {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const order = orders.find(o => o.token === token);
    
    if (!order) {
        showNotification('Order not found', 'error');
        return;
    }
    
    // Set basic order info
    document.getElementById('modalOrderToken').textContent = `#${order.token}`;
    document.getElementById('modalCustomerName').textContent = order.customerName;
    document.getElementById('modalOrderTime').textContent = new Date(order.date).toLocaleString();
    document.getElementById('modalDeliveryTime').textContent = order.deliveryTime;
    
    // Set payment method
    let paymentMethod = 'Cash on Delivery';
    if (order.paymentMethod === 'upi') paymentMethod = 'UPI Payment';
    if (order.paymentMethod === 'card') paymentMethod = 'Credit/Debit Card';
    if (order.paymentMethod === 'netbanking') paymentMethod = 'Net Banking';
    document.getElementById('modalPaymentMethod').textContent = paymentMethod;
    
    // Set status badge
    const statusBadge = document.getElementById('modalOrderStatus');
    statusBadge.textContent = order.status;
    statusBadge.className = 'order-status-badge ' + getStatusClass(order.status);
    
    // Set order items
    const itemsTable = document.getElementById('modalOrderItems');
    itemsTable.innerHTML = order.items.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>₹${item.price.toFixed(2)}</td>
            <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');
    
    // Set totals
    document.getElementById('modalSubtotal').textContent = `₹${order.subtotal.toFixed(2)}`;
    document.getElementById('modalTax').textContent = `₹${order.tax.toFixed(2)}`;
    document.getElementById('modalTotal').textContent = `₹${order.total.toFixed(2)}`;
    
    // Set special instructions
    const notesElement = document.getElementById('modalOrderNotes');
    notesElement.textContent = order.notes || 'No special instructions';
    
    // Set action buttons based on current status
    const actionsContainer = document.getElementById('modalOrderActions');
    actionsContainer.innerHTML = '';
    
    if (order.status === 'pending') {
        actionsContainer.innerHTML += `
            <button class="prepare-btn" onclick="updateOrderStatus('${order.token}', 'preparing')">
                <i class="fas fa-utensils"></i> Start Preparing
            </button>
        `;
    }
    
    if (order.status === 'preparing') {
        actionsContainer.innerHTML += `
            <button class="ready-btn" onclick="updateOrderStatus('${order.token}', 'ready')">
                <i class="fas fa-check"></i> Mark as Ready
            </button>
        `;
    }
    
    if (order.status === 'ready') {
        actionsContainer.innerHTML += `
            <button class="complete-btn" onclick="updateOrderStatus('${order.token}', 'completed')">
                <i class="fas fa-clipboard-check"></i> Mark as Completed
            </button>
        `;
    }
    
    actionsContainer.innerHTML += `
        <button class="print-btn" onclick="window.print()">
            <i class="fas fa-print"></i> Print Receipt
        </button>
    `;
    
    // Show the modal
    document.getElementById('orderDetailsModal').classList.add('active');
}

// Load food items for management
function loadFoodItems(category = 'all') {
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const foodItemsGrid = document.getElementById('foodItemsGrid');
    foodItemsGrid.innerHTML = '';
    
    // Filter by category if needed
    const filteredItems = category === 'all' 
        ? foodItems 
        : foodItems.filter(item => item.category === category);
    
    if (filteredItems.length === 0) {
        foodItemsGrid.innerHTML = `
            <div class="no-food-items">
                <i class="fas fa-utensils"></i>
                <p>No food items found</p>
                <button class="add-food-btn" onclick="showAddFoodModal()">
                    <i class="fas fa-plus"></i> Add Your First Food Item
                </button>
            </div>
        `;
        return;
    }
    
    filteredItems.forEach(item => {
        const foodCard = document.createElement('div');
        foodCard.className = 'food-item-card';
        foodCard.innerHTML = `
            <div class="food-item-img-container">
                <img src="${item.image || '../src/image/default-food.jpg'}" alt="${item.name}" class="food-item-img">
                ${item.tags && item.tags.includes('popular') ? `
                <div class="food-item-badge popular">
                    <i class="fas fa-star"></i> Popular
                </div>
                ` : ''}
                ${item.tags && item.tags.includes('spicy') ? `
                <div class="food-item-badge spicy">
                    <i class="fas fa-pepper-hot"></i> Spicy
                </div>
                ` : ''}
                ${item.tags && item.tags.includes('new') ? `
                <div class="food-item-badge new">
                    <i class="fas fa-certificate"></i> New
                </div>
                ` : ''}
                <div class="food-item-veg-icon ${item.type}">
                    <i class="fas fa-dot-circle"></i>
                </div>
            </div>
            <div class="food-item-info">
                <h3 class="food-item-name">${item.name}</h3>
                <div class="food-item-category">${item.category}</div>
                <p class="food-item-desc">${item.description}</p>
                <div class="food-item-footer">
                    <div class="food-item-price">₹${item.price}</div>
                    <div class="food-item-actions">
                        <button class="food-item-action-btn edit" onclick="showEditFoodModal(${item.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="food-item-action-btn delete" onclick="deleteFoodItem(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        foodItemsGrid.appendChild(foodCard);
    });
}

// Show modal to add new food item
function showAddFoodModal() {
    document.getElementById('foodModalTitle').textContent = 'Add New Food Item';
    document.getElementById('foodItemId').value = '';
    document.getElementById('foodItemForm').reset();
    document.getElementById('foodItemModal').classList.add('active');
}

// Show modal to edit food item
function showEditFoodModal(id) {
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const foodItem = foodItems.find(item => item.id === id);
    
    if (!foodItem) {
        showNotification('Food item not found', 'error');
        return;
    }
    
    document.getElementById('foodModalTitle').textContent = 'Edit Food Item';
    document.getElementById('foodItemId').value = foodItem.id;
    document.getElementById('foodName').value = foodItem.name;
    document.getElementById('foodCategory').value = foodItem.category;
    document.getElementById('foodPrice').value = foodItem.price;
    document.getElementById('foodDescription').value = foodItem.description || '';
    document.querySelector(`input[name="foodType"][value="${foodItem.type}"]`).checked = true;
    document.getElementById('foodImage').value = foodItem.image || '';
    
    // Reset checkboxes
    document.querySelectorAll('input[name="foodTags"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Set checked tags
    if (foodItem.tags) {
        foodItem.tags.forEach(tag => {
            const checkbox = document.querySelector(`input[name="foodTags"][value="${tag}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
    
    document.getElementById('foodItemModal').classList.add('active');
}

// Save food item (add or update)
function saveFoodItem(event) {
    event.preventDefault();
    
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const idInput = document.getElementById('foodItemId');
    const isEdit = !!idInput.value;
    
    // Get form values
    const foodItem = {
        name: document.getElementById('foodName').value,
        category: document.getElementById('foodCategory').value,
        price: parseFloat(document.getElementById('foodPrice').value),
        description: document.getElementById('foodDescription').value,
        type: document.querySelector('input[name="foodType"]:checked').value,
        image: document.getElementById('foodImage').value
    };
    
    // Get selected tags
    const tags = [];
    document.querySelectorAll('input[name="foodTags"]:checked').forEach(checkbox => {
        tags.push(checkbox.value);
    });
    
    if (tags.length > 0) {
        foodItem.tags = tags;
    }
    
    if (isEdit) {
        // Update existing item
        const id = parseInt(idInput.value);
        const index = foodItems.findIndex(item => item.id === id);
        
        if (index !== -1) {
            foodItems[index] = { ...foodItems[index], ...foodItem };
            showNotification('Food item updated successfully', 'success');
        }
    } else {
        // Add new item
        const newId = foodItems.length > 0 ? Math.max(...foodItems.map(item => item.id)) + 1 : 1;
        foodItems.push({ id: newId, ...foodItem });
        showNotification('Food item added successfully', 'success');
    }
    
    // Save to localStorage
    localStorage.setItem('ssm_canteen_food_items', JSON.stringify(foodItems));
    
    // Close modal and refresh food items
    closeFoodModal();
    loadFoodItems(document.querySelector('.category-btn.active').dataset.category);
}

// Delete food item
function deleteFoodItem(id) {
    if (!confirm('Are you sure you want to delete this food item?')) return;
    
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const updatedItems = foodItems.filter(item => item.id !== id);
    
    localStorage.setItem('ssm_canteen_food_items', JSON.stringify(updatedItems));
    showNotification('Food item deleted successfully', 'success');
    
    // Refresh food items
    loadFoodItems(document.querySelector('.category-btn.active').dataset.category);
}

// Close food modal
function closeFoodModal() {
    document.getElementById('foodItemModal').classList.remove('active');
}

// Update analytics data
function updateAnalytics() {
    const orders = JSON.parse(localStorage.getItem('ssm_canteen_orders')) || [];
    const period = document.getElementById('analyticsPeriod').value;
    
    // Filter orders by period
    const now = new Date();
    let filteredOrders = [];
    
    switch(period) {
        case 'today':
            const today = now.toISOString().split('T')[0];
            filteredOrders = orders.filter(order => order.date.includes(today));
            break;
        case 'week':
            const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredOrders = orders.filter(order => new Date(order.date) >= oneWeekAgo);
            break;
        case 'month':
            const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            filteredOrders = orders.filter(order => new Date(order.date) >= oneMonthAgo);
            break;
        case 'year':
            const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            filteredOrders = orders.filter(order => new Date(order.date) >= oneYearAgo);
            break;
    }
    
    // Calculate analytics metrics
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Update summary cards
    document.getElementById('totalRevenue').textContent = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('avgOrderValue').textContent = `₹${avgOrderValue.toFixed(2)}`;
    
    // TODO: Update charts with the filtered data
    updateCharts(filteredOrders);
    updateTopItemsTable(filteredOrders);
}

// Update charts with order data
function updateCharts(orders) {
    // Revenue trend chart (last 7 days)
    const revenueCtx = document.getElementById('revenueChart').getContext('2d');
    const dates = [];
    const revenues = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dates.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dailyRevenue = orders
            .filter(order => order.date.includes(dateStr))
            .reduce((sum, order) => sum + order.total, 0);
        
        revenues.push(dailyRevenue);
    }
    
    if (window.revenueChart) {
        window.revenueChart.destroy();
    }
    
    window.revenueChart = new Chart(revenueCtx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Daily Revenue (₹)',
                data: revenues,
                backgroundColor: 'rgba(255, 107, 107, 0.2)',
                borderColor: 'rgba(255, 107, 107, 1)',
                borderWidth: 2,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Top items chart
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const itemCounts = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!itemCounts[item.name]) {
                itemCounts[item.name] = 0;
            }
            itemCounts[item.name] += item.quantity;
        });
    });
    
    const sortedItems = Object.entries(itemCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    const topItemsCtx = document.getElementById('topItemsChart').getContext('2d');
    
    if (window.topItemsChart) {
        window.topItemsChart.destroy();
    }
    
    window.topItemsChart = new Chart(topItemsCtx, {
        type: 'bar',
        data: {
            labels: sortedItems.map(item => item[0]),
            datasets: [{
                label: 'Quantity Sold',
                data: sortedItems.map(item => item[1]),
                backgroundColor: 'rgba(78, 205, 196, 0.7)',
                borderColor: 'rgba(78, 205, 196, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Order status chart
    const statusCounts = {
        pending: 0,
        preparing: 0,
        ready: 0,
        completed: 0
    };
    
    orders.forEach(order => {
        statusCounts[order.status]++;
    });
    
    const statusCtx = document.getElementById('statusChart').getContext('2d');
    
    if (window.statusChart) {
        window.statusChart.destroy();
    }
    
    window.statusChart = new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Preparing', 'Ready', 'Completed'],
            datasets: [{
                data: [
                    statusCounts.pending,
                    statusCounts.preparing,
                    statusCounts.ready,
                    statusCounts.completed
                ],
                backgroundColor: [
                    'rgba(253, 203, 110, 0.7)',
                    'rgba(9, 132, 227, 0.7)',
                    'rgba(0, 184, 148, 0.7)',
                    'rgba(108, 117, 125, 0.7)'
                ],
                borderColor: [
                    'rgba(253, 203, 110, 1)',
                    'rgba(9, 132, 227, 1)',
                    'rgba(0, 184, 148, 1)',
                    'rgba(108, 117, 125, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            }
        }
    });
    
    // Hourly sales chart
    const hourlySales = Array(24).fill(0);
    
    orders.forEach(order => {
        const hour = new Date(order.date).getHours();
        hourlySales[hour] += order.total;
    });
    
    const hourlyCtx = document.getElementById('hourlyChart').getContext('2d');
    
    if (window.hourlyChart) {
        window.hourlyChart.destroy();
    }
    
    window.hourlyChart = new Chart(hourlyCtx, {
        type: 'bar',
        data: {
            labels: Array.from({length: 24}, (_, i) => `${i}:00`),
            datasets: [{
                label: 'Revenue by Hour (₹)',
                data: hourlySales,
                backgroundColor: 'rgba(255, 159, 64, 0.7)',
                borderColor: 'rgba(255, 159, 64, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Update top items table
function updateTopItemsTable(orders) {
    const foodItems = JSON.parse(localStorage.getItem('ssm_canteen_food_items')) || [];
    const itemCounts = {};
    const itemRevenue = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!itemCounts[item.name]) {
                itemCounts[item.name] = 0;
                itemRevenue[item.name] = 0;
            }
            itemCounts[item.name] += item.quantity;
            itemRevenue[item.name] += item.price * item.quantity;
        });
    });
    
    const sortedItems = Object.entries(itemCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const topItemsTable = document.getElementById('topItemsTable');
    topItemsTable.innerHTML = '';
    
    sortedItems.forEach(([name, count], index) => {
        const row = document.createElement('tr');
        const foodItem = foodItems.find(item => item.name === name) || {};
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${name}</td>
            <td>${foodItem.category || 'N/A'}</td>
            <td>${count}</td>
            <td>₹${itemRevenue[name].toFixed(2)}</td>
        `;
        topItemsTable.appendChild(row);
    });
}

// Get status class for styling
function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'status-pending';
        case 'preparing': return 'status-preparing';
        case 'ready': return 'status-ready';
        case 'completed': return 'status-completed';
        default: return '';
    }
}

// Close modal
function closeModal() {
    document.getElementById('orderDetailsModal').classList.remove('active');
}

// Refresh orders
function refreshOrders() {
    const activeTab = document.querySelector('.status-tab.active');
    loadOrders(activeTab ? activeTab.dataset.status : 'all');
    showNotification('Orders refreshed', 'info');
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
window.showOrderDetails = showOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.refreshOrders = refreshOrders;
window.closeModal = closeModal;
window.showAddFoodModal = showAddFoodModal;
window.showEditFoodModal = showEditFoodModal;
window.saveFoodItem = saveFoodItem;
window.deleteFoodItem = deleteFoodItem;
window.closeFoodModal = closeFoodModal;
window.loadAnalytics = loadAnalytics;
window.loadFoodManagement = loadFoodManagement;
window.loadDashboard = loadDashboard;