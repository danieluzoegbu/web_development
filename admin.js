let adminFoods = [];
let adminOrders = [];

document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("logoutBtn").addEventListener("click", logoutAdmin);
    document.getElementById("foodForm").addEventListener("submit", saveFood);

    checkAdminSession();
});

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function checkAdminSession() {
    try {
        const response = await fetch("api/auth.php");
        const data = await response.json();

        if (data.authenticated) {
            document.getElementById("adminContent").classList.remove("hidden");
            loadAdminFoods();
            loadOrders();
        } else {
            redirectToLogin();
        }
    } catch (error) {
        redirectToLogin();
    }
}

async function logoutAdmin() {
    await fetch("api/auth.php", {
        method: "DELETE"
    });

    adminFoods = [];
    adminOrders = [];
    redirectToLogin();
}

function redirectToLogin() {
    window.location.href = "admin-login.html";
}

async function loadAdminFoods() {
    const table = document.getElementById("adminFoodTable");

    table.innerHTML = `
        <tr>
            <td colspan="5">Loading foods...</td>
        </tr>
    `;

    try {
        const response = await fetch("api/foods.php");
        const data = await response.json();

        adminFoods = data.foods || [];

        table.innerHTML = "";

        if (adminFoods.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">No food items found.</td>
                </tr>
            `;
            updateDashboardCards();
            return;
        }

        adminFoods.forEach(function (food) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <div class="table-food">
                        <span class="table-food-icon">
                            <img src="${getFoodImage(food)}" alt="${escapeHtml(food.name)}" loading="lazy" onerror="this.src='${getFallbackFoodImage()}'">
                        </span>
                        <div>
                            <strong>${escapeHtml(food.name)}</strong>
                            <small>${escapeHtml(food.description || "No description")}</small>
                        </div>
                    </div>
                </td>

                <td>${escapeHtml(food.category)}</td>

                <td>
                    <strong>${Number(food.price).toFixed(0)} HUF</strong>
                </td>

                <td>
                    <span class="availability-badge ${Number(food.available) === 1 ? "available-badge" : "unavailable-badge"}">
                        ${Number(food.available) === 1 ? "Available" : "Unavailable"}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" onclick="editFood(${Number(food.id)})">Edit</button>
                        <button class="delete-btn" onclick="deleteFood(${Number(food.id)})">Delete</button>
                    </div>
                </td>
            `;

            table.appendChild(row);
        });

        updateDashboardCards();

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="error">Could not load foods. Check your foods API.</td>
            </tr>
        `;
    }
}

async function saveFood(event) {
    event.preventDefault();

    const foodId = document.getElementById("foodId").value;
    const message = document.getElementById("foodMessage");

    const foodData = {
        name: document.getElementById("foodName").value.trim(),
        description: document.getElementById("foodDescription").value.trim(),
        price: document.getElementById("foodPrice").value,
        category: document.getElementById("foodCategory").value.trim(),
        available: document.getElementById("foodAvailable").value
    };

    if (!foodData.name || !foodData.price || Number(foodData.price) <= 0) {
        message.textContent = "Food name and a valid positive price are required.";
        message.className = "message error";
        return;
    }

    let method = "POST";

    if (foodId) {
        method = "PUT";
        foodData.id = foodId;
    }

    try {
        const response = await fetch("api/foods.php", {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(foodData)
        });

        const data = await response.json();

        if (response.status === 401) {
            redirectToLogin();
            return;
        }

        if (data.success) {
            message.textContent = foodId ? "Food updated successfully." : "Food added successfully.";
            message.className = "message success";

            resetFoodForm();
            loadAdminFoods();
        } else {
            message.textContent = data.message || "Could not save food.";
            message.className = "message error";
        }

    } catch (error) {
        message.textContent = "Server error. Could not save food.";
        message.className = "message error";
    }
}

function editFood(id) {
    const food = adminFoods.find(function (item) {
        return Number(item.id) === Number(id);
    });

    if (!food) return;

    document.getElementById("foodId").value = food.id;
    document.getElementById("foodName").value = food.name;
    document.getElementById("foodDescription").value = food.description || "";
    document.getElementById("foodPrice").value = food.price;
    document.getElementById("foodCategory").value = food.category;
    document.getElementById("foodAvailable").value = food.available;

    document.getElementById("formTitle").textContent = "Edit Food";

    window.scrollTo({
        top: 350,
        behavior: "smooth"
    });
}

function resetFoodForm() {
    document.getElementById("foodForm").reset();
    document.getElementById("foodId").value = "";
    document.getElementById("foodCategory").value = "African Meal";
    document.getElementById("foodAvailable").value = "1";
    document.getElementById("formTitle").textContent = "Add New Food";
}

async function deleteFood(id) {
    const confirmDelete = confirm("Are you sure you want to delete this food item?");

    if (!confirmDelete) return;

    try {
        const response = await fetch(`api/foods.php?id=${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (response.status === 401) {
            redirectToLogin();
            return;
        }

        if (data.success) {
            loadAdminFoods();
        } else {
            alert(data.message || "Could not delete food.");
        }

    } catch (error) {
        alert("Server error. Could not delete food.");
    }
}

async function loadOrders() {
    const table = document.getElementById("ordersTable");

    table.innerHTML = `
        <tr>
            <td colspan="6">Loading orders...</td>
        </tr>
    `;

    try {
        const response = await fetch("api/orders.php");
        const data = await response.json();

        if (response.status === 401) {
            redirectToLogin();
            return;
        }

        adminOrders = data.orders || [];

        table.innerHTML = "";

        if (adminOrders.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">No orders found yet.</td>
                </tr>
            `;
            updateDashboardCards();
            return;
        }

        adminOrders.forEach(function (order) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <strong>#${Number(order.id)}</strong>
                    <small class="table-date">${escapeHtml(formatDate(order.created_at))}</small>
                </td>

                <td>${escapeHtml(order.customer_name)}</td>

                <td>${escapeHtml(order.phone)}</td>

                <td>
                    <strong>${Number(order.total_price).toFixed(0)} HUF</strong>
                </td>

                <td>
                    <span class="status-badge ${getStatusClass(order.status)}">
                        ${escapeHtml(order.status)}
                    </span>
                </td>

                <td>
                    <select class="status-select" onchange="updateOrderStatus(${Number(order.id)}, this.value)">
                        <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
                        <option value="Preparing" ${order.status === "Preparing" ? "selected" : ""}>Preparing</option>
                        <option value="Out for Delivery" ${order.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                        <option value="Completed" ${order.status === "Completed" ? "selected" : ""}>Completed</option>
                        <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                    </select>
                </td>
            `;

            table.appendChild(row);
        });

        updateDashboardCards();

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="error">Could not load orders. Check your orders API.</td>
            </tr>
        `;
    }
}

async function updateOrderStatus(id, status) {
    try {
        const response = await fetch("api/orders.php", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id,
                status: status
            })
        });

        const data = await response.json();

        if (response.status === 401) {
            redirectToLogin();
            return;
        }

        if (!data.success) {
            alert(data.message || "Could not update order status.");
        }

        loadOrders();

    } catch (error) {
        alert("Server error. Could not update order status.");
    }
}

function updateDashboardCards() {
    const totalFoods = adminFoods.length;

    const availableFoods = adminFoods.filter(function (food) {
        return Number(food.available) === 1;
    }).length;

    const totalOrders = adminOrders.length;

    const pendingOrders = adminOrders.filter(function (order) {
        return order.status === "Pending";
    }).length;

    document.getElementById("totalFoods").textContent = totalFoods;
    document.getElementById("availableFoods").textContent = availableFoods;
    document.getElementById("totalOrders").textContent = totalOrders;
    document.getElementById("pendingOrders").textContent = pendingOrders;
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

function getStatusClass(status) {
    if (status === "Pending") return "badge-pending";
    if (status === "Preparing") return "badge-preparing";
    if (status === "Out for Delivery") return "badge-delivery";
    if (status === "Completed") return "badge-completed";
    if (status === "Cancelled") return "badge-cancelled";

    return "badge-pending";
}

function formatDate(dateText) {
    if (!dateText) return "";

    const date = new Date(dateText);

    if (isNaN(date.getTime())) {
        return dateText;
    }

    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}
