
const state = {
  products: [],
  cart: new Map(),
  filters: { search: "", category: "", sort: "featured", page: 1 },
  lastBrowsedCategory: ""
};
const listeners = new Set();
const CART_STORAGE_KEY = "countryedu_cart_v1";

try {
  const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
  for (const row of saved) {
    if (row?.product?.id != null && Number(row.quantity) > 0) {
      state.cart.set(row.product.id, { product: row.product, quantity: Number(row.quantity) });
    }
  }
} catch {
  localStorage.removeItem(CART_STORAGE_KEY);
}

export const store = {
  getState: () => state,
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  setProducts(products) {
    state.products = products;
    
    const latestById = new Map(products.map(product => [String(product.id), product]));
    for (const [id, row] of state.cart) {
      const latest = latestById.get(String(id));
      if (!latest || latest.stock <= 0) state.cart.delete(id);
      else {
        row.product = latest;
        row.quantity = Math.min(row.quantity, latest.stock);
      }
    }
    this.emit();
  },
  setFilter(key, value) { state.filters[key] = value; if (key !== "page") state.filters.page = 1; this.emit(); },
  setPage(page) { state.filters.page = page; this.emit(); },
  addToCart(product) {
    const old = state.cart.get(product.id);
    const quantity = (old?.quantity || 0) + 1;
    state.cart.set(product.id, { product, quantity });
    this.emit();
  },
  changeQuantity(id, delta) {
    const row = state.cart.get(id);
    if (!row) return;
    row.quantity += delta;
    if (row.quantity <= 0) state.cart.delete(id);
    this.emit();
  },
  setCartQuantity(id, quantity) {
    const row = state.cart.get(id);
    if (!row) return;
    if (quantity <= 0) state.cart.delete(id);
    else row.quantity = quantity;
    this.emit();
  },
  clearCart() { state.cart.clear(); this.emit(); },
  setLastBrowsedCategory(category) { state.lastBrowsedCategory = category; },
  emit() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([...state.cart.values()]));
    } catch (error) {
      console.warn("Cart could not be saved in LocalStorage", error);
    }
    listeners.forEach(fn => fn(state));
  }
};
