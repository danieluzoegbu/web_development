document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("statusForm").addEventListener("submit", checkStatus);
});

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function checkStatus(event) {
    event.preventDefault();

    const orderId = document.getElementById("orderId").value;
    const result = document.getElementById("statusResult");

    result.innerHTML = `
        <div class="loading-box">
            <div class="loader"></div>
            <p>Checking your order...</p>
        </div>
    `;

    try {
        const response = await fetch(`api/orders.php?id=${encodeURIComponent(orderId)}`);
        const data = await response.json();

        if (!data.success) {
            result.innerHTML = `
                <div class="error-result">
                    <div class="empty-icon">&#10060;</div>
                    <h2>Order not found</h2>
                    <p>No order was found with ID <strong>${escapeHtml(orderId)}</strong>.</p>
                    <p>Please check the order ID and try again.</p>
                </div>
            `;
            return;
        }

        const order = data.order;
        const items = data.items || [];

        let itemList = "";

        items.forEach(function (item) {
            itemList += `
                <div class="order-item-row">
                    <div>
                        <strong>${escapeHtml(item.name)}</strong>
                        <small>Quantity: ${Number(item.quantity)}</small>
                    </div>
                    <span>${Number(item.item_price).toFixed(0)} HUF</span>
                </div>
            `;
        });

        result.innerHTML = `
            <div class="order-result-card">
                <div class="order-result-header">
                    <div>
                        <p>Order ID</p>
                        <h2>#${Number(order.id)}</h2>
                    </div>

                    <span class="status-badge ${getStatusClass(order.status)}">
                        ${escapeHtml(order.status)}
                    </span>
                </div>

                <div class="progress-box">
                    ${getProgressSteps(order.status)}
                </div>

                <div class="order-info-grid">
                    <div class="info-box">
                        <span>Customer</span>
                        <strong>${escapeHtml(order.customer_name)}</strong>
                    </div>

                    <div class="info-box">
                        <span>Phone</span>
                        <strong>${escapeHtml(order.phone)}</strong>
                    </div>

                    <div class="info-box full">
                        <span>Delivery Address</span>
                        <strong>${escapeHtml(order.address)}</strong>
                    </div>
                </div>

                <div class="order-items-box">
                    <h3>Ordered Items</h3>
                    ${itemList}
                </div>

                <div class="order-total-box">
                    <span>Total Amount</span>
                    <strong>${Number(order.total_price).toFixed(0)} HUF</strong>
                </div>

                <p class="tracking-note">
                    Keep this order ID for tracking: <strong>#${Number(order.id)}</strong>
                </p>
            </div>
        `;

    } catch (error) {
        result.innerHTML = `
            <div class="error-result">
                <div class="empty-icon">&#9888;</div>
                <h2>Server error</h2>
                <p>Could not check order status. Please check your backend API.</p>
            </div>
        `;
    }
}

function getStatusClass(status) {
    if (status === "Pending") return "badge-pending";
    if (status === "Preparing") return "badge-preparing";
    if (status === "Out for Delivery") return "badge-delivery";
    if (status === "Completed") return "badge-completed";
    if (status === "Cancelled") return "badge-cancelled";

    return "badge-pending";
}

function getProgressSteps(status) {
    const steps = ["Pending", "Preparing", "Out for Delivery", "Completed"];

    let currentIndex = steps.indexOf(status);

    if (status === "Cancelled") {
        return `
            <div class="cancelled-box">
                This order has been cancelled.
            </div>
        `;
    }

    return steps.map(function (step, index) {
        const active = index <= currentIndex ? "active-step" : "";

        return `
            <div class="progress-step ${active}">
                <div class="step-circle">${index + 1}</div>
                <p>${escapeHtml(step)}</p>
            </div>
        `;
    }).join("");
}
