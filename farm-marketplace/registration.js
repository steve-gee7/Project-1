// HELPER: FORMAT CURRENCY IN KES
function formatKES(amount) {
    return "KES " + Number(amount).toLocaleString("en-KE");
}

// LOGOUT FUNCTIONALITY
const logoutBtn = document.getElementById("logoutBtn");
logoutBtn?.addEventListener("click", function(event) {
    event.preventDefault();
    localStorage.removeItem("currentUser");
    alert("You have been logged out.");
    window.location.href = "welcomeNote.html";
});

// REGISTRATION FUNCTIONALITY
const registerForm = document.getElementById("registerForm");

registerForm?.addEventListener("submit", function(event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const accountType = document.getElementById("accountType").value;

    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users") || "[]");
    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        alert("An account with this email already exists!");
        return;
    }

    const newUser = {
        fullName: fullName,
        email: email,
        phone: phone,
        password: password,
        accountType: accountType
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful! You can now log in.");
    registerForm.reset();
    window.location.hash = "login";
});

// LOGIN FUNCTIONALITY
const loginForm = document.getElementById("loginForm");

loginForm?.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    let users = JSON.parse(localStorage.getItem("users") || "[]");
    const loggedInUser = users.find(user =>
        user.email === email && user.password === password
    );

    if (!loggedInUser) {
        alert("Invalid email or password!");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(loggedInUser));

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

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        this.value = "";
        previewImage.style.display = "none";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image is too large. Please select an image below 2 MB.");
        this.value = "";
        previewImage.style.display = "none";
        return;
    }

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
const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
// GET A UNIQUE CART KEY FOR EACH BUYER
function getCartKey() {
    if (!currentUser || !currentUser.email) {
        return "cart";
    }

    return `cart_${currentUser.email.toLowerCase().trim()}`;
}
function displayProducts() {
    if (!productList || !currentUser) return;

    let products = JSON.parse(localStorage.getItem("products") || "[]");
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

        const title = document.createElement("h3");
        title.textContent = product.name;

        const cat = document.createElement("p");
        cat.textContent = "Category: " + product.category;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = formatKES(product.price);

        const qty = document.createElement("p");
        qty.textContent = "Quantity: " + product.quantity;

        const desc = document.createElement("p");
        desc.textContent = product.description;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit Product";
        editButton.addEventListener("click", function() {
            editProduct(product.id);
        });

        details.append(title, cat, price, qty, desc, editButton);
        card.append(image, details);
        productList.appendChild(card);
    });
}

function editProduct(productId) {
    let products = JSON.parse(localStorage.getItem("products") || "[]");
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

    const newPrice = prompt("Enter product price (KES):", product.price);
    if (newPrice === null) return;

    const newQuantity = prompt("Enter available quantity:", product.quantity);
    if (newQuantity === null) return;

    const newDescription = prompt("Enter product description:", product.description);
    if (newDescription === null) return;

    if (!newName.trim() || !newCategory.trim() ||
        !newDescription.trim() || !Number.isFinite(Number(newPrice)) ||
        Number(newPrice) <= 0 || Number(newQuantity) < 0) {
        alert("Please enter valid product details.");
        return;
    }

    product.name = newName.trim();
    product.category = newCategory.trim();
    product.price = Number(newPrice);
    product.quantity = Number(newQuantity);
    product.description = newDescription.trim();

    localStorage.setItem("products", JSON.stringify(products));
    alert("Product updated successfully!");
    displayProducts();
}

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
        let products = JSON.parse(localStorage.getItem("products") || "[]");

        const newProduct = {
            id: Date.now(),
            name: document.getElementById("productName").value.trim(),
            category: document.getElementById("productCategory").value.trim(),
            price: Number(document.getElementById("productPrice").value),
            quantity: Number(document.getElementById("productQuantity").value),
            description: document.getElementById("productDescription").value.trim(),
            image: reader.result,
            farmerEmail: currentUser.email,
            farmerName: currentUser.fullName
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

displayProducts();
// BUYER DASHBOARD FUNCTIONALITY
const availableProducts = document.getElementById("availableProducts");
const priceTableBody = document.getElementById("priceTableBody");
const searchProducts = document.getElementById("searchProducts");
const farmerFilters = document.getElementById("farmerFilters");
const cartItems = document.getElementById("cartItems");

let selectedFarmer = "all";

function renderFarmerFilters() {
    if (!farmerFilters) return;

    const products = JSON.parse(localStorage.getItem("products") || "[]");
    const uniqueFarmers = Array.from(new Set(products.map(p => p.farmerName || p.farmerEmail)));

    farmerFilters.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "farmer-pill" + (selectedFarmer === "all" ? " active" : "");
    allBtn.textContent = "All Farmers";
    allBtn.addEventListener("click", function() {
        selectedFarmer = "all";
        renderFarmerFilters();
        displayAvailableProducts(searchProducts?.value || "");
    });
    farmerFilters.appendChild(allBtn);

    uniqueFarmers.forEach(farmer => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "farmer-pill" + (selectedFarmer === farmer ? " active" : "");
        btn.textContent = farmer;
        btn.addEventListener("click", function() {
            selectedFarmer = farmer;
            renderFarmerFilters();
            displayAvailableProducts(searchProducts?.value || "");
        });
        farmerFilters.appendChild(btn);
    });
}

function displayAvailableProducts(searchTerm = "") {
    if (!availableProducts) return;

    const products = JSON.parse(localStorage.getItem("products") || "[]");
    const query = searchTerm.toLowerCase().trim();

    const filteredProducts = products.filter(product => {
        const farmerLabel = (product.farmerName || product.farmerEmail || "").toLowerCase();
        const matchesSearch =
            product.name.toLowerCase().includes(query) ||
            product.category.toLowerCase().includes(query) ||
            farmerLabel.includes(query);

        const matchesFarmer =
            selectedFarmer === "all" ||
            (product.farmerName || product.farmerEmail) === selectedFarmer;

        return matchesSearch && matchesFarmer;
    });

    availableProducts.innerHTML = "";
    if (priceTableBody) priceTableBody.innerHTML = "";

    if (filteredProducts.length === 0) {
        availableProducts.textContent = "No products found.";
        if (priceTableBody) {
            const emptyRow = document.createElement("tr");
            const emptyCell = document.createElement("td");
            emptyCell.colSpan = 6;
            emptyCell.textContent = "No matching products found.";
            emptyRow.appendChild(emptyCell);
            priceTableBody.appendChild(emptyRow);
        }
        return;
    }

    filteredProducts.forEach(product => {
        const farmerDisplay = product.farmerName || product.farmerEmail || "Local Farmer";

        // 1. Product Gallery Card
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const details = document.createElement("div");
        details.className = "product-details";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const farmerEl = document.createElement("p");
        farmerEl.textContent = "Farmer: " + farmerDisplay;

        const catEl = document.createElement("p");
        catEl.textContent = "Category: " + product.category;

        const priceEl = document.createElement("p");
        priceEl.className = "product-price";
        priceEl.textContent = formatKES(product.price);

        const stockEl = document.createElement("p");
        stockEl.textContent = "Available: " + product.quantity;

        const descEl = document.createElement("p");
        descEl.textContent = product.description;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = product.quantity > 0 ? "Add to Cart" : "Out of Stock";
        button.disabled = product.quantity <= 0;
        button.addEventListener("click", function() {
            addToCart(product.id);
        });

        details.append(title, farmerEl, catEl, priceEl, stockEl, descEl, button);
        card.append(image, details);
        availableProducts.appendChild(card);

        // 2. Price List Table Row (using safe DOM methods)
        if (priceTableBody) {
            const row = document.createElement("tr");

            const tdName = document.createElement("td");
            tdName.textContent = product.name;
            tdName.style.fontWeight = "bold";

            const tdCat = document.createElement("td");
            tdCat.textContent = product.category;

            const tdFarmer = document.createElement("td");
            tdFarmer.textContent = farmerDisplay;

            const tdStock = document.createElement("td");
            tdStock.textContent = product.quantity;

            const tdPrice = document.createElement("td");
            tdPrice.textContent = formatKES(product.price);

            const tdAction = document.createElement("td");
            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "table-add-btn";
            addBtn.textContent = "Add";
            addBtn.disabled = product.quantity <= 0;
            addBtn.addEventListener("click", function() {
                addToCart(product.id);
            });
            tdAction.appendChild(addBtn);

            row.append(tdName, tdCat, tdFarmer, tdStock, tdPrice, tdAction);
            priceTableBody.appendChild(row);
        }
    });
}

searchProducts?.addEventListener("input", function() {
    displayAvailableProducts(this.value);
});

// SHOPPING CART FUNCTIONALITY
function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem("products") || "[]");
    const product = products.find(item => item.id === productId);

    if (!product || product.quantity <= 0) {
        alert("This product is currently unavailable.");
        return;
    }

    let cart = JSON.parse(localStorage.getItem(getCartKey()) || "[]");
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

    localStorage.setItem(getCartKey(), JSON.stringify(cart));
    displayCart();
}

function displayCart() {
    if (!cartItems) return;

    const cart = JSON.parse(localStorage.getItem(getCartKey()) || "[]");
    const products = JSON.parse(localStorage.getItem("products") || "[]");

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
        cartCard.className = "cart-card";

        const productName = document.createElement("h3");
        productName.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "Unit Price: " + formatKES(product.price);

        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";
        decreaseButton.addEventListener("click", function() {
            updateCartQuantity(product.id, -1);
        });

        const quantityDisplay = document.createElement("span");
        quantityDisplay.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.disabled = item.quantity >= product.quantity;
        increaseButton.addEventListener("click", function() {
            updateCartQuantity(product.id, 1);
        });

        quantityControls.append(decreaseButton, quantityDisplay, increaseButton);

        const subtotalElement = document.createElement("p");
        subtotalElement.style.fontWeight = "bold";
        subtotalElement.textContent = "Subtotal: " + formatKES(subtotal);

// REMOVE FROM CART BUTTON
const removeButton = document.createElement("button");
removeButton.type = "button";
removeButton.textContent = "Remove";
removeButton.className = "remove-cart-btn";

removeButton.addEventListener("click", function() {
    removeFromCart(product.id);
});

cartCard.append(
    productName,
    price,
    quantityControls,
    subtotalElement,
    removeButton
);
       cartItems.appendChild(cartCard);
    });

    const totalElement = document.createElement("h3");
    totalElement.style.color = "#287a36";
    totalElement.textContent = "Total Payable: " + formatKES(total);
    cartItems.appendChild(totalElement);
}
function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem(getCartKey()) || "[]");

    cart = cart.filter(item => item.productId !== productId);

    localStorage.setItem(getCartKey(), JSON.stringify(cart));

    displayCart();
}
function updateCartQuantity(productId, change) {

    let cart = JSON.parse(localStorage.getItem(getCartKey()) || "[]");
    const products = JSON.parse(localStorage.getItem("products") || "[]");

    const cartItem = cart.find(item => item.productId === productId);
    const product = products.find(item => item.id === productId);

    if (!cartItem || !product) return;

    const newQuantity = cartItem.quantity + change;

    if (newQuantity > product.quantity) {
        alert("You have reached the available stock limit.");
        return;
    }

    if (newQuantity <= 0) {

        cart = cart.filter(item => item.productId !== productId);

    } else {

        cartItem.quantity = newQuantity;

    }

    localStorage.setItem(getCartKey, JSON.stringify(cart));

    displayCart();
}

// INITIALIZE BUYER DASHBOARD
if (availableProducts) {
    renderFarmerFilters();
    displayAvailableProducts();
    displayCart();
}
// CHECKOUT - DELIVERY DETAILS VALIDATION

const deliveryForm = document.getElementById("deliveryForm");

if (deliveryForm) {
    deliveryForm.addEventListener("submit", function(event) {
        event.preventDefault();

        // Get delivery details
        const name = document.getElementById("deliveryName").value.trim();
        const phone = document.getElementById("deliveryPhone").value.trim();
        const town = document.getElementById("deliveryTown").value.trim();
        const address = document.getElementById("deliveryAddress").value.trim();

        // Clear previous errors
        document.getElementById("nameError").textContent = "";
        document.getElementById("phoneError").textContent = "";
        document.getElementById("townError").textContent = "";
        document.getElementById("addressError").textContent = "";

        let valid = true;

        // Validate name
        if (name === "") {
            document.getElementById("nameError").textContent = "Please enter your full name.";
            valid = false;
        }

        // Validate Kenyan phone number
        const phonePattern = /^(?:\+254|0)(?:7|1)\d{8}$/;

        if (!phonePattern.test(phone)) {
            document.getElementById("phoneError").textContent = "Enter a valid Kenyan phone number.";
            valid = false;
        }

        // Validate town
        if (town === "") {
            document.getElementById("townError").textContent = "Please enter your town.";
            valid = false;
        }

        // Validate address
        if (address === "") {
            document.getElementById("addressError").textContent = "Please enter your delivery address.";
            valid = false;
        }

        if (!valid) {
            return;
        }

        alert("Delivery details validated successfully!");
    });
}