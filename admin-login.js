document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("loginForm").addEventListener("submit", loginAdmin);
    redirectIfAlreadyLoggedIn();
});

async function redirectIfAlreadyLoggedIn() {
    try {
        const response = await fetch("api/auth.php");
        const data = await response.json();

        if (data.authenticated) {
            window.location.href = "admin.html";
        }
    } catch (error) {
        // The form will show a clearer message if login fails.
    }
}

async function loginAdmin(event) {
    event.preventDefault();

    const message = document.getElementById("loginMessage");

    try {
        const response = await fetch("api/auth.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: document.getElementById("adminUsername").value.trim(),
                password: document.getElementById("adminPassword").value
            })
        });

        const data = await response.json();

        if (!data.success) {
            message.textContent = data.message || "Login failed.";
            message.className = "message error";
            return;
        }

        window.location.href = "admin.html";
    } catch (error) {
        message.textContent = "Server error. Could not log in.";
        message.className = "message error";
    }
}
