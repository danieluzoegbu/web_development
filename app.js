let foods = [];
let cart = [];

document.addEventListener("DOMContentLoaded", function () {
    loadFoods();

    document.getElementById("orderForm").addEventListener("submit", placeOrder);

    document.getElementById("searchInput").addEventListener("input", function () {
        displayFoods(this.value);
    });
});

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function loadFoods() {
    const foodList = document.getElementById("foodList");

    try {
        const response = await fetch("api/foods.php");
        const data = await response.json();

        foods = (data.foods || []).filter(function (food) {
            return Number(food.available) === 1;
        });

        displayFoods("");

    } catch (error) {
        foodList.innerHTML = "<p class='error'>Could not load food items. Please check your API.</p>";
    }
}

function displayFoods(searchText) {
    const foodList = document.getElementById("foodList");
    const search = searchText.toLowerCase();

    const filteredFoods = foods.filter(function (food) {
        return String(food.name || "").toLowerCase().includes(search) ||
               String(food.category || "").toLowerCase().includes(search);
    });

    foodList.innerHTML = "";

    if (filteredFoods.length === 0) {
        foodList.innerHTML = "<p>No food found.</p>";
        return;
    }

    filteredFoods.forEach(function (food) {
        const card = document.createElement("div");
        card.className = "food-card";

        card.innerHTML = `
            <div class="food-image">
                <img src="${getFoodImage(food)}" alt="${escapeHtml(food.name)}" loading="lazy" onerror="this.src='${getFallbackFoodImage()}'">
            </div>

            <h3>${escapeHtml(food.name)}</h3>

            <p>${escapeHtml(food.description || "Fresh affordable meal for students.")}</p>

            <div class="food-meta">
                <span class="category">${escapeHtml(food.category)}</span>
                <span class="price">${Number(food.price).toFixed(0)} HUF</span>
            </div>

            <button class="add-btn" onclick="addToCart(${Number(food.id)})">
                Add to Cart
            </button>
        `;

        foodList.appendChild(card);
    });
}

function getFoodImage(food) {
    const name = String(food.name || "").toLowerCase();
    const category = String(food.category || "").toLowerCase();

    if (name.includes("jollof")) {
        return "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=700&q=80";
    }

    if (name.includes("fried rice")) {
        return "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=700&q=80";
    }

    if (name.includes("plantain")) {
        return "https://images.unsplash.com/photo-1625938144755-652e08e359b7?auto=format&fit=crop&w=700&q=80";
    }

    if (name.includes("beans")) {
        return "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=700&q=80";
    }

    if (name.includes("chicken")) {
        return "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=700&q=80";
    }

    if (name.includes("combo") || category.includes("combo")) {
        return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80";
    }

    return getFallbackFoodImage();
}

function getFallbackFoodImage() {
    return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80";
}

function addToCart(foodId) {
    const food = foods.find(function (item) {
        return Number(item.id) === Number(foodId);
    });

    if (!food) return;

    const existingItem = cart.find(function (item) {
        return Number(item.food_id) === Number(foodId);
    });

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            food_id: Number(food.id),
            name: food.name,
            price: Number(food.price),
            quantity: 1
        });
    }

    displayCart();
}

function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p class='empty-cart'>Your cart is empty.</p>";
    }

    let total = 0;
    let count = 0;

    cart.forEach(function (item) {
        total += item.price * item.quantity;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <div>
                <strong>${escapeHtml(item.name)}</strong>
                <small>${item.price.toFixed(0)} HUF x ${item.quantity}</small>
            </div>

            <div class="cart-actions">
                <button class="qty-btn" onclick="decreaseQuantity(${Number(item.food_id)})">-</button>
                <button class="qty-btn" onclick="increaseQuantity(${Number(item.food_id)})">+</button>
                <button class="remove-btn" onclick="removeFromCart(${Number(item.food_id)})">x</button>
            </div>
        `;

        cartItems.appendChild(div);
    });

    cartTotal.textContent = total.toFixed(0);
    cartCount.textContent = count === 1 ? "1 item" : `${count} items`;
}

function increaseQuantity(foodId) {
    const item = cart.find(function (item) {
        return Number(item.food_id) === Number(foodId);
    });

    if (item && item.quantity < 99) {
        item.quantity += 1;
    }

    displayCart();
}

function decreaseQuantity(foodId) {
    const item = cart.find(function (item) {
        return Number(item.food_id) === Number(foodId);
    });

    if (!item) return;

    item.quantity -= 1;

    if (item.quantity <= 0) {
        removeFromCart(foodId);
        return;
    }

    displayCart();
}

function removeFromCart(foodId) {
    cart = cart.filter(function (item) {
        return Number(item.food_id) !== Number(foodId);
    });

    displayCart();
}

async function placeOrder(event) {
    event.preventDefault();

    const message = document.getElementById("orderMessage");

    if (cart.length === 0) {
        message.textContent = "Please add at least one food item to your cart.";
        message.className = "message error";
        return;
    }

    const orderData = {
        customer_name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        note: document.getElementById("note").value.trim(),
        items: cart.map(function (item) {
            return {
                food_id: item.food_id,
                quantity: item.quantity
            };
        })
    };

    try {
        const response = await fetch("api/orders.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (data.success) {
            message.textContent = `Order placed successfully. Your order ID is ${data.order_id}.`;
            message.className = "message success";

            cart = [];
            displayCart();
            document.getElementById("orderForm").reset();
        } else {
            message.textContent = data.message || "Could not place order.";
            message.className = "message error";
        }

    } catch (error) {
        message.textContent = "Server error. Please check your backend API.";
        message.className = "message error";
    }
}
