
import { PRODUCTS } from "./products.js";
import { store } from "./store.js";
import {
    renderAll,
    renderProducts,
    renderCart
} from "./render.js";


const $ = (selector) => document.querySelector(selector);

// Search debounce timer

let searchTimer;

// 1. TOAST NOTIFICATION

function toast(message) {

    const region = $("#toastRegion");

    if (!region) return;

    const node = document.createElement("div");

    node.className = "toast show text-bg-dark border-0";
    node.setAttribute("role", "status");

    node.innerHTML = `
        <div class="d-flex">
            <div class="toast-body"></div>

            <button
                type="button"
                class="btn-close btn-close-white me-2 m-auto"
                aria-label="Close">
            </button>
        </div>
    `;

    node.querySelector(".toast-body").textContent = message;

    node.querySelector("button").addEventListener("click", () => {
        node.remove();
    });

    region.append(node);

    window.setTimeout(() => {
        node.remove();
    }, 3000);
}

// 2. POPULATE PRODUCT CATEGORIES


function populateCategories(products) {

    const categoryFilter = $("#categoryFilter");

    if (!categoryFilter) return;

    const categories = [
        ...new Set(products.map(product => product.category))
    ].sort();

    categoryFilter.innerHTML = `
        <option value="">All categories</option>
        ${categories.map(category => `
            <option value="${category}">
                ${category}
            </option>
        `).join("")}
    `;
}


// 3. LOAD PRODUCTS


function loadProducts() {

    const loadingState = $("#loadingState");
    const errorState = $("#errorState");

    try {

        if (loadingState) {
            loadingState.classList.remove("d-none");
        }

        if (errorState) {
            errorState.classList.add("d-none");
        }

      
        const products = PRODUCTS.map(product => ({
            ...product
        }));

        
        store.setProducts(products);

        
        populateCategories(products);

        
        if (loadingState) {
            loadingState.classList.add("d-none");
        }

        
        renderAll();

        console.log("Products loaded successfully:", products.length);

    } catch (error) {

        console.error("Product loading error:", error);

        if (loadingState) {
            loadingState.classList.add("d-none");
        }

        if (errorState) {
            errorState.classList.remove("d-none");
        }
    }
}



// 4. SEARCH FUNCTIONALITY

$("#searchForm")?.addEventListener("submit", event => {

    event.preventDefault();

    store.setFilter("search", $("#searchInput").value);

});

$("#searchInput")?.addEventListener("input", event => {

    window.clearTimeout(searchTimer);

    const searchValue = event.target.value;

  
    searchTimer = window.setTimeout(() => {

        store.setFilter("search", searchValue);

    }, 250);

});


// 5. CATEGORY FILTER

$("#categoryFilter")?.addEventListener("change", event => {

    const category = event.target.value;

    store.setFilter("category", category);

    store.setLastBrowsedCategory(category);

});


// 6. PRODUCT SORTING

$("#sortSelect")?.addEventListener("change", event => {

    store.setFilter("sort", event.target.value);

});


// 7. PAGINATION

$("#prevPage")?.addEventListener("click", () => {

    const currentPage = store.getState().filters.page;

    store.setPage(Math.max(1, currentPage - 1));

});

$("#nextPage")?.addEventListener("click", () => {

    const currentPage = store.getState().filters.page;

    store.setPage(currentPage + 1);

});


// 8. RETRY BUTTON

$("#retryButton")?.addEventListener("click", () => {

    loadProducts();

});


// 9. ADD TO CART

$("#productGrid")?.addEventListener("click", event => {

    const button = event.target.closest(".add-cart");

    if (!button) return;

    const product = store.getState().products.find(
        item => String(item.id) === button.dataset.id
    );

    if (!product) return;

    if (product.stock <= 0) {

        toast("Sorry! This product is out of stock.");

        return;
    }

    const existingItem = store.getState().cart.get(product.id);

    if (existingItem && existingItem.quantity >= product.stock) {

        toast("Available stock limit reached.");

        return;
    }

    store.addToCart(product);

    toast(`${product.title} added to cart.`);

});


// 10. CART QUANTITY MANAGEMENT


$("#cartItems")?.addEventListener("click", event => {

    const button = event.target.closest(".quantity-btn");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const delta = Number(button.dataset.delta);

    const cartItem = store.getState().cart.get(productId);

    if (!cartItem) return;

  
    if (
        delta > 0 &&
        cartItem.quantity >= cartItem.product.stock
    ) {

        toast("You have reached the available stock limit.");

        return;
    }

    store.changeQuantity(productId, delta);

});



// 11. CHECKOUT


$("#checkoutButton")?.addEventListener("click", () => {

    const cart = [...store.getState().cart.values()];

    if (cart.length === 0) {

        toast("Your shopping cart is empty.");

        return;
    }

    const totalAmount = cart.reduce((total, item) => {

        return total + item.product.price * item.quantity;

    }, 0);

    toast(`Demo checkout. Total amount: ₹${totalAmount.toFixed(2)}`);

});



// 12. PRODUCT RECOMMENDATIONS


$("#recommendButton")?.addEventListener("click", () => {

    const {
        products,
        lastBrowsedCategory
    } = store.getState();

    const matches = products.filter(product => {

        return (
            lastBrowsedCategory &&
            product.category === lastBrowsedCategory
        );

    }).slice(0, 3);

    const recommendations = matches.length
        ? matches
        : products.slice(0, 3);

    const output = $("#recommendationOutput");

    if (output) {

        output.textContent = recommendations
            .map(product => product.title)
            .join(" · ");

    }

});



// 13. PAGE VISIBILITY OPTIMIZATION


document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {

        renderAll();

    }

});


// 14. CENTRALIZED STATE SUBSCRIPTION


store.subscribe(() => {

    renderProducts();

    renderCart();

});



// 15. APPLICATION INITIALIZATION


const yearElement = $("#year");

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}

renderCart();

loadProducts();

console.log("CountryEdu E-Commerce application initialized!");
