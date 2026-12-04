// REGISTRATION FUNCTIONALITY

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function(event) {

    // Prevent page from refreshing
    event.preventDefault();

    // Get registration details
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const accountType = document.getElementById("accountType").value;

    // Check password length
    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    // Check password confirmation
    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    // Get existing accounts
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check whether email already exists
    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        alert("An account with this email already exists!");
        return;
    }

    // Create new user account
    const newUser = {
        fullName: fullName,
        email: email,
        phone: phone,
        password: password,
        accountType: accountType
    };

    // Save account
    users.push(newUser);

    localStorage.setItem("users", JSON.stringify(users));

    // Notify user
    alert("Registration successful! You can now log in.");

    // Clear registration form
    registerForm.reset();

    // Redirect to login
    window.location.hash = "login";

});

// LOGIN FUNCTIONALITY

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {

    // Prevent page from refreshing
    event.preventDefault();

    // Get login details
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    // Get registered users
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Find matching account
    const loggedInUser = users.find(user =>
        user.email === email && user.password === password
    );

    // Check whether account exists
    if (!loggedInUser) {
        alert("Invalid email or password!");
        return;
    }

    // Save currently logged-in user
    localStorage.setItem("currentUser", JSON.stringify(loggedInUser));

    // Redirect according to account type
    if (loggedInUser.accountType === "farmer") {
        alert("Welcome, Farmer " + loggedInUser.fullName + "!");
        // Farmer dashboard will come here
    } else if (loggedInUser.accountType === "buyer") {
        alert("Welcome, Buyer " + loggedInUser.fullName + "!");
        // Buyer dashboard will come here
    }

});