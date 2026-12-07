// REGISTRATION FUNCTIONALITY

const registerForm = document.getElementById("registerForm");

registerForm?.addEventListener("submit", function(event) {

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

loginForm?.addEventListener("submit", function(event) {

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
    window.location.href = "farmer-dashboard.html";

} else if (loggedInUser.accountType === "buyer") {
    alert("Welcome, Buyer " + loggedInUser.fullName + "!");
    window.location.href = "buyer-dashboard.html";
}

});

// PRODUCT IMAGE PREVIEW

const productImage = document.getElementById("productImage");
const previewImage = document.getElementById("previewImage");

productImage?.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) {
        previewImage.style.display = "none";
        return;
    }

    // Check that the selected file is an image
    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        this.value = "";
        previewImage.style.display = "none";
        return;
    }

    // Check image size (maximum 2 MB)
    if (file.size > 2 * 1024 * 1024) {
        alert("Image is too large. Please select an image below 2 MB.");
        this.value = "";
        previewImage.style.display = "none";
        return;
    }

    // Display image preview
    const reader = new FileReader();

    reader.onload = function(event) {
        previewImage.src = event.target.result;
        previewImage.style.display = "block";
    };

    reader.readAsDataURL(file);

});

// FARMER PRODUCT MANAGEMENT

const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");

const currentUser = JSON.parse(localStorage.getItem("currentUser"));

// Display farmer's products
function displayProducts() {

    if (!productList || !currentUser) return;

    let products = JSON.parse(localStorage.getItem("products")) || [];

    const farmerProducts = products.filter(product =>
        product.farmerEmail === currentUser.email
    );

    productList.innerHTML = "";

    if (farmerProducts.length === 0) {
        productList.textContent = "You have not added any products yet.";
        return;
    }

    farmerProducts.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const details = document.createElement("div");
        details.className = "product-details";

        details.innerHTML = `
            <h3>${product.name}</h3>
            <p>Category: ${product.category}</p>
            <p class="product-price">KSh ${product.price}</p>
            <p>Quantity: ${product.quantity}</p>
            <p>${product.description}</p>
        `;

        card.appendChild(image);
        card.appendChild(details);

        productList.appendChild(card);

    });
}

// Save a new product
productForm?.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!currentUser || currentUser.accountType !== "farmer") {
        alert("Please log in using a farmer account.");
        return;
    }

    const file = productImage.files[0];

    if (!file) {
        alert("Please select a product image.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {

        let products = JSON.parse(localStorage.getItem("products")) || [];

        const newProduct = {
            id: Date.now(),
            name: document.getElementById("productName").value.trim(),
            category: document.getElementById("productCategory").value.trim(),
            price: Number(document.getElementById("productPrice").value),
            quantity: Number(document.getElementById("productQuantity").value),
            description: document.getElementById("productDescription").value.trim(),
            image: reader.result,
            farmerEmail: currentUser.email
        };

        products.push(newProduct);

        try {
            localStorage.setItem("products", JSON.stringify(products));

            alert("Product added successfully!");

            productForm.reset();
            previewImage.style.display = "none";

            displayProducts();

        } catch (error) {
            alert("Storage is full. Try using a smaller image.");
        }
    };

    reader.readAsDataURL(file);

});

// Load existing products
displayProducts();