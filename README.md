# CountryEdu E-Commerce Frontend (No Node.js)

## Technology
- HTML5, CSS3, Bootstrap 5
- Vanilla JavaScript (ES modules)
- AJAX using `XMLHttpRequest`
- LocalStorage can be used for cart persistence in the next enhancement

No Node.js, npm, React, JSON Server, package installation or build step is required.

## Run the project
1. Extract the project ZIP.
2. Open the folder in VS Code.
3. Install the **Live Server** extension in VS Code.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The browser opens the frontend (usually `http://127.0.0.1:5500`).

You can also use any ordinary static web server. Do not double-click `index.html` because browsers restrict JavaScript ES modules and cross-origin AJAX on `file://`.

## AJAX API
The project loads product data from:
`https://fakestoreapi.com/products`

The browser sends a GET request using `XMLHttpRequest` in `js/api.js`.
The API supplies sample product information and prices. FakeStoreAPI does not provide real inventory, so the `stock` field is generated demo data and must not be treated as live stock.

## Implemented
- Responsive Bootstrap storefront
- AJAX product loading with XMLHttpRequest
- Search, category filter, sorting and pagination
- Shopping cart and quantity controls, persisted in LocalStorage
- In-memory API cache and duplicate-request prevention
- Debounced search
- Lazy-loaded product images
- Periodic refresh and tab-visibility refresh
- Centralized JavaScript state
- Accessible labels, live regions and keyboard-friendly controls

## Production limitations
This is a frontend learning demo. For real current prices, stock, orders, authentication and payment, connect a trusted backend API. The server must validate price and inventory again during checkout. Client-side code cannot guarantee stock accuracy or support millions of users by itself.
