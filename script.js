// Configuration
const CONFIG = {
    storeWhatsApp: '2348104428406', // Your WhatsApp number
    storeName: 'QuickShop',
    currency: '₦'
};

// Sample Products Data
const products = [
  {
    id: 1,
    name: "Origina Ankara",
    price: 25000,
    image: "images/1.jpeg",
    category: "Ankara"
  },
  {
    id: 2,
    name: "Aso Oke",
    price: 75000,
    image: "images/2.jpeg",
    category: "Gown"
  },
  {
    id: 3,
    name: "Daviva",
    price: 35000,
    image: "images/3.jpeg",
    category: "Daviva"
  },
    {
    id: 3,
    name: "Jalabia",
    price: 35000,
    image: "images/3.jpeg",
    category: "Daviva"
  }


  
];


// State
let cart = [];
let customerInfo = {};
let currentStep = 1;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
});

// Format currency
function formatPrice(price) {
    return CONFIG.currency + price.toLocaleString();
}

// Render Products
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <span class="product-category">${product.category}</span>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-footer">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button onclick="addToCart(${product.id})" class="add-btn">
                        <i class="fas fa-plus"></i> Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    showToast(`${product.name} added to cart!`);
    
    // Animate cart icon
    const cartCount = document.getElementById('cart-count');
    cartCount.classList.add('cart-bounce');
    setTimeout(() => cartCount.classList.remove('cart-bounce'), 300);
}

// Update Cart UI
function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-total').textContent = formatPrice(total);
    
    const continueBtn = document.getElementById('continue-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (continueBtn) continueBtn.disabled = count === 0;
    if (checkoutBtn) checkoutBtn.disabled = count === 0;

    // Render cart items
    const cartItemsContainer = document.getElementById('cart-items');
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <p class="cart-item-price">${formatPrice(item.price)}</p>
                    <div class="cart-item-controls">
                        <button onclick="updateQuantity(${item.id}, -1)" class="qty-btn">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="qty-btn">+</button>
                        <button onclick="removeFromCart(${item.id})" class="remove-btn">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

// Show/Hide Cart
function showCart() {
    document.getElementById('cart-overlay').classList.add('active');
    document.getElementById('cart-sidebar').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideCart() {
    document.getElementById('cart-overlay').classList.remove('active');
    document.getElementById('cart-sidebar').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Navigate Steps
function goToStep(step) {
    currentStep = step;
    
    // Hide all steps
    for (let i = 1; i <= 5; i++) {
        const stepEl = document.getElementById(`step${i}`);
        if (stepEl) stepEl.classList.add('hidden');
    }
    
    // Show current step
    const currentStepEl = document.getElementById(`step${step}`);
    if (currentStepEl) {
        currentStepEl.classList.remove('hidden');
        currentStepEl.classList.add('fade-in');
    }
    
    // Update indicators
    for (let i = 1; i <= 4; i++) {
        const indicator = document.getElementById(`step${i}-indicator`);
        if (indicator) {
            indicator.classList.remove('active', 'completed');
            if (i < step) {
                indicator.classList.add('completed');
            } else if (i === step) {
                indicator.classList.add('active');
            }
        }
    }

    // Update review section if on step 3
    if (step === 3) {
        updateReviewSection();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Validate Form and Continue
function validateAndContinue() {
    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const address = document.getElementById('customer-address').value.trim();

    if (!name || !phone || !address) {
        showToast('Please fill in all required fields!', 'error');
        return;
    }

    customerInfo = {
        name,
        phone,
        email: document.getElementById('customer-email').value.trim(),
        address,
        instructions: document.getElementById('special-instructions').value.trim()
    };

    goToStep(3);
}

// Update Review Section
function updateReviewSection() {
    const customerDiv = document.getElementById('review-customer-info');
    customerDiv.innerHTML = `
        <p><strong>Name:</strong> ${customerInfo.name}</p>
        <p><strong>Phone:</strong> ${customerInfo.phone}</p>
        ${customerInfo.email ? `<p><strong>Email:</strong> ${customerInfo.email}</p>` : ''}
        <p><strong>Address:</strong> ${customerInfo.address}</p>
        ${customerInfo.instructions ? `<p><strong>Notes:</strong> ${customerInfo.instructions}</p>` : ''}
    `;

    const itemsDiv = document.getElementById('review-items');
    itemsDiv.innerHTML = cart.map(item => `
        <div class="review-item">
            <div class="review-item-info">
                <img src="${item.image}" alt="${item.name}" class="review-item-image">
                <div>
                    <p class="review-item-name">${item.name}</p>
                    <p class="review-item-qty">Qty: ${item.quantity} × ${formatPrice(item.price)}</p>
                </div>
            </div>
            <span class="review-item-price">${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('review-total').textContent = formatPrice(total);
}

// Generate Order ID
function generateOrderId() {
    return 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// Submit Order
function submitOrder() {
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Sending...';

    const orderId = generateOrderId();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderDate = new Date().toLocaleString();

    // Build WhatsApp message
    let message = `🛒 *NEW ORDER - ${orderId}*\n`;
    message += `📅 ${orderDate}\n`;
    message += `━━━━━━━━━━━━━━━\n\n`;
    message += `👤 *Customer Details*\n`;
    message += `Name: ${customerInfo.name}\n`;
    message += `Phone: ${customerInfo.phone}\n`;
    if (customerInfo.email) message += `Email: ${customerInfo.email}\n`;
    message += `Address: ${customerInfo.address}\n`;
    if (customerInfo.instructions) message += `Notes: ${customerInfo.instructions}\n`;
    message += `\n━━━━━━━━━━━━━━━\n\n`;
    message += `📦 *Order Items*\n\n`;
    
    cart.forEach((item, index) => {
        message += `${index + 1}. ${item.name}\n`;
        message += `   Qty: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}\n\n`;
    });
    
    message += `━━━━━━━━━━━━━━━\n`;
    message += `💰 *TOTAL: ${formatPrice(total)}*\n`;
    message += `━━━━━━━━━━━━━━━\n\n`;
    message += `Thank you for your order! 🙏`;

    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://api.whatsapp.com/send?phone=${CONFIG.storeWhatsApp}&text=${encodedMessage}`;

    // Simulate a small delay for UX
    setTimeout(() => {
        // Open WhatsApp in new tab/window
        const whatsappWindow = window.open(whatsappURL, '_blank');
        
        // Store order details for confirmation
        sessionStorage.setItem('lastOrderId', orderId);
        sessionStorage.setItem('lastOrderTotal', formatPrice(total));
        
        // Show confirmation
        document.getElementById('order-id-display').textContent = orderId;
        document.getElementById('order-total-display').textContent = formatPrice(total);
        
        goToStep(5);
        
        // Reset cart after successful order
        cart = [];
        updateCartUI();
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Send Order to WhatsApp';
    }, 1000);
}

// Start New Order
function startNewOrder() {
    // Reset form
    document.getElementById('customer-form').reset();
    customerInfo = {};
    
    // Go back to products
    goToStep(1);
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toast.className = `toast ${type}`;
    toastMessage.textContent = message;
    
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}
