const PAGE_SIZE = 8;
import { store } from "./store.js";

const $ = selector => document.querySelector(selector);
const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

function safeText(value) {

  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

}

export function renderProducts() {
  
  const { products, filters } = store.getState();
  const query = filters.search.trim().toLowerCase();
  let list = products.filter(p =>
    (!query || `${p.title} ${p.category}`.toLowerCase().includes(query)) &&
    (!filters.category || p.category === filters.category)
  );
  if (filters.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (filters.sort === "name") list.sort((a, b) => a.title.localeCompare(b.title));

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  if (page !== filters.page) store.setPage(page);
  const start = (page - 1) * PAGE_SIZE;
  const visible = list.slice(start, start + PAGE_SIZE);

  $("#loadingState").classList.add("d-none");
  $("#errorState").classList.add("d-none");
  $("#resultSummary").textContent = `${list.length} product(s) found`;
  $("#pageInfo").textContent = `Page ${page} of ${totalPages}`;
  $("#prevPage").disabled = page <= 1;
  $("#nextPage").disabled = page >= totalPages;

  $("#productGrid").innerHTML = visible.map(p => `
    <div class="col-6 col-md-4 col-xl-3">
      <article class="card product-card">
        <img class="product-image" src="${safeText(p.image)}" alt="${safeText(p.title)}" loading="lazy">
        <div class="card-body d-flex flex-column">
          <span class="badge text-bg-light align-self-start mb-2">${safeText(p.category)}</span>
          <h3 class="h6">${safeText(p.title)}</h3>
          <p class="small text-secondary flex-grow-1">${safeText(p.description)}</p>
          <div class="product-price">${money(p.price)}</div>
          <div class="stock-label ${p.stock > 0 ? "text-success" : "text-danger"} mb-2">
            ${p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
          </div>
          <button class="btn btn-primary btn-sm add-cart" data-id="${safeText(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>Add to cart</button>
        </div>
      </article>
    </div>`).join("");

  if (!visible.length) $("#productGrid").innerHTML = '<div class="col-12"><p class="text-center text-secondary py-4">No products match your search.</p></div>';
}

export function renderCart() {
  const cart = [...store.getState().cart.values()];
  const count = cart.reduce((sum, row) => sum + row.quantity, 0);
  const total = cart.reduce((sum, row) => sum + row.quantity * row.product.price, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total);
  $("#cartItems").innerHTML = cart.length ? cart.map(({ product, quantity }) => `
    <div class="d-flex gap-2 align-items-center mb-3">
      <img src="${safeText(product.image)}" alt="" width="58" height="58" class="rounded object-fit-cover">
      <div class="flex-grow-1">
        <div class="small fw-semibold">${safeText(product.title)}</div>
        <div class="small text-secondary">${money(product.price)} × ${quantity}</div>
        <div class="btn-group btn-group-sm mt-1" role="group" aria-label="Change quantity">
          <button class="btn btn-outline-secondary quantity-btn" data-id="${safeText(product.id)}" data-delta="-1" aria-label="Decrease quantity">−</button>
          <button class="btn btn-outline-secondary" disabled>${quantity}</button>
          <button class="btn btn-outline-secondary quantity-btn" data-id="${safeText(product.id)}" data-delta="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
    </div>`).join("") : '<p class="text-secondary">Your cart is empty.</p>';
}

export function renderAll() { renderProducts(); renderCart(); }
