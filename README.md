# 🛒 ShopEase Demo Store — QA Training E-Commerce Application

A production-style e-commerce application built for **QA students** to practice manual testing, automation testing, API mocking, defect reporting, and AI-powered QA workflows.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (download at https://nodejs.org)
- npm 9+ (comes with Node.js)

### Run Locally

```bash
# 1. Navigate into the project folder
cd shopease

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open your browser at http://localhost:5173
```

### Build for Production

```bash
npm run build
# Output goes to the /dist folder
```

### Preview Production Build

```bash
npm run preview
```

---

## 🌐 Deploy to Vercel (Free)

1. Push this project to a GitHub repository
2. Go to https://vercel.com and sign in
3. Click **New Project** → Import your GitHub repo
4. Vercel auto-detects Vite — click **Deploy**
5. Your site goes live at `https://your-project.vercel.app`

## 🌐 Deploy to Netlify (Free)

1. Push to GitHub
2. Go to https://netlify.com → **Add new site** → **Import from Git**
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Click **Deploy site**

---

## 🔐 Sample Login Credentials

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Admin    | admin@shopease.com     | Admin123!   |
| Customer | john@example.com       | Password1   |

> **Note:** Passwords are intentionally stored in plain text in localStorage (Bug #24) — a security defect for students to identify.

---

## 💳 Coupon Codes

| Code      | Discount | Minimum Order |
|-----------|----------|---------------|
| SAVE10    | 10% off  | $50           |
| WELCOME20 | 20% off  | $100          |
| FLAT15    | $15 off  | $75           |
| QA2024    | 25% off  | No minimum    |

---

## 🐛 Complete List of Intentional Defects

These bugs are deliberately built in for QA training. Students should find, document, and report them.

### 🔑 Login / Registration Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 1 | Login Page | Accepts invalid email formats (e.g., `abc`, `abc@`, `@domain`) — input type is `text` instead of `email` |
| 2 | Auth Context | Email comparison is case-insensitive but password is case-sensitive (inconsistent behavior) |
| 3 | Register Page | UI label says "minimum 8 characters" but code only enforces minLength=4 |
| 4 | Register Page | Confirm password mismatch is NOT validated on form submit |
| 5 | Auth Context | Duplicate email check is case-sensitive — `User@Email.com` and `user@email.com` are treated as different accounts |

### 🛒 Cart / Coupon Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 6 | Cart / Coupon | Same coupon code can be applied multiple times, stacking discounts indefinitely |
| 7 | Cart Context | Every 5th "Add to Cart" action adds the wrong product (ID offset by +1) |

### 💰 Calculation Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 8 | Utils / Tax | Tax rate shown in UI is 8.25% but actual calculation uses 8.5% |
| 9 | Utils / Shipping | Free shipping threshold uses `>` instead of `>=` — a $100.00 order still pays shipping |
| 10 | Utils / Total | Tax is calculated on the original subtotal, NOT the post-discount amount |

### 📱 UI / Mobile Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 11 | Navbar | Mobile hamburger menu uses `position: absolute` — overlaps page content below |
| 12 | Navbar | Cart badge z-index is too low on mobile — obscured by other elements |

### 🔍 Search / Filter Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 13 | Product Card | Star rating display uses `Math.floor()` instead of `Math.round()` — a 4.9★ product shows 4 stars |
| 14 | Product Card | Out-of-stock badge is missing in grid view (only visible on product detail page) |
| 15 | Filter Panel | "Reset Filters" button resets UI state but NOT the URL query parameters |
| 16 | Filter Panel | Price range slider max is hardcoded to $500 — products exist up to $1,299 |
| 17 | Search Page | Search is case-sensitive — "laptop" finds results but "Laptop" does not |
| 18 | Products Page | "Price: Low to High" sort actually sorts High to Low (comparator is reversed) |
| 21 | Search Page | Search only matches product name — ignores description and tags |

### 🛍️ Product Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 19 | Product Detail | Quantity input has no maximum — allows selecting more than available stock |
| 20 | Product Detail | Image gallery "Previous" button uses `Math.max(1, ...)` — cannot navigate to the first image (index 0) |

### 📦 Checkout Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 22 | Checkout | Shipping form validation skips the "Street Address" field entirely |
| 23 | Checkout | Payment accepts ANY 16-digit card number — no Luhn algorithm validation |

### 🔒 Security Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 24 | Auth / Storage | All user passwords stored as plain text in localStorage — visible in browser DevTools |
| 25 | Cart | Cart data is NOT cleared on back-navigation from order confirmation page |

### 🛠️ Admin Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 26 | Admin Dashboard | Delete product button has NO confirmation dialog — instant deletion |
| 27 | Admin Product Form | Price field accepts negative values (no minimum validation) |
| 28 | Admin Product Form | Image URL field accepts any string — no URL format validation |
| 29 | Admin Orders | Updating order status resets all local state, losing any active search filters |

### 📞 Contact Form Defects

| # | Location | Defect Description |
|---|----------|--------------------|
| 30 | Contact Page | Form submits successfully even when the Message field is completely empty |
| 31 | Contact Page | Phone number field accepts alphabetic characters (no numeric validation) |
| 32 | Contact Page | After successful submission, form fields are NOT cleared |

---

## 🧪 Suggested QA Test Scenarios

### Manual Testing — Smoke Tests
- [ ] Verify homepage loads with products displayed
- [ ] Verify navigation links work (Home, Products, Cart, Login)
- [ ] Verify footer links are present

### Functional Testing — User Registration
- [ ] Register with valid data — expect success
- [ ] Register with duplicate email — expect error message
- [ ] Register with password under 8 characters — **find Bug #3**
- [ ] Register without confirming password — **find Bug #4**
- [ ] Register with email in different case — **find Bug #5**

### Functional Testing — Login
- [ ] Login with valid credentials
- [ ] Login with invalid password — expect rejection
- [ ] Login with `notanemail` as email — **find Bug #1**
- [ ] Login with uppercase email, correct password — **find Bug #2**

### Functional Testing — Cart
- [ ] Add single product to cart
- [ ] Add same product twice — verify quantity increments
- [ ] Add 5 products rapidly — **find Bug #7**
- [ ] Apply coupon SAVE10 — verify 10% discount
- [ ] Apply same coupon twice — **find Bug #6**
- [ ] Remove item from cart
- [ ] Verify cart persists on page refresh

### Functional Testing — Search & Filter
- [ ] Search "wireless" — verify results
- [ ] Search "Wireless" (capital W) — **find Bug #17**
- [ ] Filter by Electronics category
- [ ] Sort by "Price: Low to High" — **find Bug #18**
- [ ] Apply price range filter, then click Reset — **find Bug #15**
- [ ] Use price range slider — **find Bug #16**

### Calculation Testing
- [ ] Add item, proceed to checkout, verify tax percentage
- [ ] Add coupon, verify tax is on discounted price — **find Bug #10**
- [ ] Add exactly $100 of items, verify free shipping — **find Bug #9**
- [ ] Check tax rate in cart summary vs checkout — **find Bug #8**

### Checkout Testing
- [ ] Complete checkout with all valid data
- [ ] Leave Street Address blank, submit — **find Bug #22**
- [ ] Enter any 16-digit number as card — **find Bug #23**
- [ ] Complete order, click Back — **find Bug #25**

### Admin Testing
- [ ] Login as admin, navigate to /admin
- [ ] Delete a product — **find Bug #26**
- [ ] Edit product, set price to -$10 — **find Bug #27**
- [ ] Add product with non-URL in image field — **find Bug #28**
- [ ] Change order status, check if search resets — **find Bug #29**

### Contact Form Testing
- [ ] Submit with valid name, email, subject, but empty message — **find Bug #30**
- [ ] Enter "abcdef" in phone field — **find Bug #31**
- [ ] Submit form successfully, verify form is still filled — **find Bug #32**

### Mobile Responsiveness Testing
- [ ] Test on 375px viewport (iPhone SE)
- [ ] Open mobile menu — **find Bug #11**
- [ ] Check cart icon badge position on mobile — **find Bug #12**

### Security Testing
- [ ] Open Browser DevTools → Application → Local Storage
- [ ] Find `shopease_users` key — **find Bug #24** (plain text passwords)
- [ ] Check if session persists after browser close

---

## 🤖 Playwright Automation Test Ideas

### Setup

```bash
npm install -D @playwright/test
npx playwright install
```

### Example Test: Login Flow

```typescript
import { test, expect } from '@playwright/test';

test('should login with valid credentials', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'john@example.com');
  await page.fill('input[name="password"]', 'Password1');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/');
  await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
});

test('Bug #1: Login accepts invalid email format', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'notanemail');
  await page.fill('input[name="password"]', 'Password1');
  await page.click('button[type="submit"]');
  // BUG: This should fail but might succeed
  await expect(page.locator('.error-message')).not.toBeVisible(); // demonstrates the bug
});
```

### Example Test: Cart Calculation Bug

```typescript
test('Bug #9: $100 order should qualify for free shipping', async ({ page }) => {
  // Add products totaling exactly $100
  await page.goto('/products/prod_001');
  // ... add to cart
  await page.goto('/cart');
  const shippingText = await page.locator('[data-testid="shipping-cost"]').textContent();
  expect(shippingText).toBe('FREE'); // This FAILS due to Bug #9
});
```

### Suggested Test Suite Structure

```
tests/
  auth/
    login.spec.ts
    register.spec.ts
    logout.spec.ts
  cart/
    add-to-cart.spec.ts
    coupon.spec.ts
    calculations.spec.ts
  checkout/
    shipping-validation.spec.ts
    payment-validation.spec.ts
    order-confirmation.spec.ts
  search/
    search-results.spec.ts
    filters.spec.ts
    sorting.spec.ts
  admin/
    product-crud.spec.ts
    order-management.spec.ts
  contact/
    form-validation.spec.ts
  accessibility/
    a11y.spec.ts
```

---

## 🌐 API Testing Simulation Ideas

The app uses localStorage as a backend mock. For API testing practice, students can use the **browser's Network tab** or build a companion Express/JSON Server API.

### Option 1: Intercept with Playwright

```typescript
// Mock a "products API" and intercept
await page.route('/api/products', route => {
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ products: [] }),
  });
});
```

### Option 2: JSON Server (Companion API)

```bash
npm install -g json-server
# Create db.json from the products data
json-server --watch db.json --port 3001
```

Then test endpoints like:
- `GET /products` — list all products
- `GET /products?category=Electronics` — filter
- `POST /orders` — place order
- `PATCH /orders/:id` — update status
- `GET /users` — list users (simulate Bug #24 — passwords exposed)

### Postman Collection Ideas

Create a Postman collection with these scenarios:
1. **Happy Path**: Add product → Add to cart → Checkout → Confirm order
2. **Negative Tests**: Invalid coupon code, out-of-stock item, empty cart checkout
3. **Auth Tests**: Login, register, duplicate email
4. **Admin Tests**: CRUD operations on products

---

## 📋 Sample Bug Report Template

```
BUG ID: SE-001
Title: Login page accepts invalid email format
Environment: Chrome 124 / Windows 11 / ShopEase v1.0
Severity: Medium
Priority: High
Reported By: [Your Name]
Date: [Date]

STEPS TO REPRODUCE:
1. Navigate to /login
2. Enter "notanemail" in the Email field
3. Enter any password
4. Click "Sign In"

EXPECTED RESULT:
An error message "Please enter a valid email address" is displayed.
Login is rejected.

ACTUAL RESULT:
Login proceeds with the invalid email format.
No validation error is shown.

ATTACHMENTS:
[Screenshot / Screen Recording]

ROOT CAUSE (for instructor):
Input field type is "text" instead of "email".
No regex validation in AuthContext.login().
```

---

## 🏗️ Project Structure

```
shopease/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── product/
│   │       ├── ProductCard.tsx
│   │       └── FilterPanel.tsx
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── CartContext.tsx
│   ├── data/
│   │   ├── products.ts
│   │   └── users.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ProductsPage.tsx
│   │   ├── ProductDetailPage.tsx
│   │   ├── SearchPage.tsx
│   │   ├── CartPage.tsx
│   │   ├── CheckoutPage.tsx
│   │   ├── OrderConfirmationPage.tsx
│   │   ├── AuthPages.tsx
│   │   ├── ProfilePages.tsx
│   │   ├── AdminPage.tsx
│   │   └── ContactPage.tsx
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🎓 Learning Objectives

Students completing this QA project will have practiced:

- **Manual Testing**: Writing test cases, exploratory testing, regression testing
- **Defect Reporting**: Clear bug reports with steps, expected vs actual, severity
- **Test Coverage**: Functional, UI, negative, boundary value, and equivalence partition tests
- **Automation**: Playwright end-to-end test scripts
- **API Testing**: Mock API intercepts, Postman collections
- **Security Awareness**: Plain text passwords, insufficient validation
- **Accessibility Testing**: Missing ARIA labels, keyboard navigation, color contrast
- **Performance Testing**: Network throttling, render blocking

---

## 📝 License

This project is created for educational purposes. All product images link to publicly available placeholder images. No real transactions occur.

---

*Built with ❤️ for the QA community. Happy bug hunting! 🐛*
