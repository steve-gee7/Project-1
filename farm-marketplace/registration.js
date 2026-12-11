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
        const editButton = document.createElement("button");
editButton.textContent = "Edit Product";

editButton.addEventListener("click", function() {
    editProduct(product.id);
});

details.appendChild(editButton);

        card.appendChild(image);
        card.appendChild(details);

        productList.appendChild(card);

    });
}

// Edit existing product
function editProduct(productId) {

    let products = JSON.parse(localStorage.getItem("products")) || [];

    const product = products.find(item =>
        item.id === productId &&
        item.farmerEmail === currentUser.email
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    const newName = prompt("Enter product name:", product.name);
    if (newName === null) return;

    const newCategory = prompt("Enter product category:", product.category);
    if (newCategory === null) return;

    const newPrice = prompt("Enter product price:", product.price);
    if (newPrice === null) return;

    const newDescription = prompt("Enter product description:", product.description);
    if (newDescription === null) return;

    if (!newName.trim() || !newCategory.trim() ||
        !newDescription.trim() || !Number.isFinite(Number(newPrice)) ||
        Number(newPrice) <= 0) {

        alert("Please enter valid product details.");
        return;
    }

    product.name = newName.trim();
    product.category = newCategory.trim();
    product.price = Number(newPrice);
    product.description = newDescription.trim();

    localStorage.setItem("products", JSON.stringify(products));

    alert("Product updated successfully!");

    displayProducts();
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

// BUYER DASHBOARD FUNCTIONALITY

const availableProducts = document.getElementById("availableProducts");
const searchProducts = document.getElementById("searchProducts");
const cartItems = document.getElementById("cartItems");

// Display products uploaded by farmers
function displayAvailableProducts(searchTerm = "") {

    if (!availableProducts) return;

    const products = JSON.parse(localStorage.getItem("products")) || [];

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    availableProducts.innerHTML = "";

    if (filteredProducts.length === 0) {
        availableProducts.textContent = "No products found.";
        return;
    }

    filteredProducts.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const details = document.createElement("div");
        details.className = "product-details";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const price = document.createElement("p");
        price.textContent = "Price: KSh " + product.price;

        const quantity = document.createElement("p");
        quantity.textContent = "Available: " + product.quantity;

        const description = document.createElement("p");
        description.textContent = product.description;

        const button = document.createElement("button");
        button.textContent = "Add to Cart";
        button.disabled = product.quantity <= 0;

        button.addEventListener("click", function() {
            addToCart(product.id);
        });

        details.append(name, category, price, quantity, description, button);

        card.append(image, details);

        availableProducts.appendChild(card);

    });
}

// Search products
searchProducts?.addEventListener("input", function() {
    displayAvailableProducts(this.value);
});

// Load products when buyer dashboard opens
displayAvailableProducts();

// SHOPPING CART FUNCTIONALITY

function addToCart(productId) {

    const products = JSON.parse(localStorage.getItem("products")) || [];

    const product = products.find(item => item.id === productId);

    if (!product || product.quantity <= 0) {
        alert("This product is currently unavailable.");
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {

        if (existingItem.quantity >= product.quantity) {
            alert("You cannot add more than the available stock.");
            return;
        }

        existingItem.quantity++;

    } else {

        cart.push({
            productId: productId,
            quantity: 1
        });

    }

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();

    alert(product.name + " added to cart!");
}

// Display shopping cart
function displayCart() {

    if (!cartItems) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const products = JSON.parse(localStorage.getItem("products")) || [];

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.textContent = "Your shopping cart is empty.";
        return;
    }

    let total = 0;

    cart.forEach(item => {

        const product = products.find(p => p.id === item.productId);

        if (!product) return;

        const subtotal = product.price * item.quantity;

        total += subtotal;

        const cartCard = document.createElement("div");

        const productName = document.createElement("h3");
        productName.textContent = product.name;

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        const price = document.createElement("p");
        price.textContent = "Subtotal: KSh " + subtotal;

        cartCard.append(productName, quantity, price);

        cartItems.appendChild(cartCard);

    });

    const totalElement = document.createElement("h3");
    totalElement.textContent = "Total: KSh " + total;

    cartItems.appendChild(totalElement);
}

// Load cart when dashboard opens
displayCart();