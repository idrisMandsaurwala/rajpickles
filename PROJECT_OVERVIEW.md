# RajPickles: Project Overview

RajPickles is an online shop for traditional Indian pickles and everyday cooking items. This document covers what has been built so far, what each part of the tech stack does and why it is used, and what is still unfinished.

To run the project on a computer, follow [SETUP.md](SETUP.md).

**Status (17 December 2026):** working shop. Customers can browse products from the database, keep a cart and wishlist, create an account, and place cash-on-delivery orders. The shop owner manages orders on an admin page. The production build passes and the order flow has been tested end to end. Online payment and other languages are not built yet (see [Known gaps](#known-gaps-and-next-steps)).

---

## What has been built

### Pages

| Route | What it does |
|---|---|
| `/` | Home page with a hero banner, the two product categories and a "why choose us" section. |
| `/shop` | Product catalogue, loaded from the database, with category tabs (Pickles / Day-to-day items), text search, a price range filter, sorting by price or name, and pagination. Out-of-stock and coming-soon items show a "Notify me" form. |
| `/product/[productId]` | Product detail page with an image gallery, a weight choice (price scales with weight), a packaging note, add to cart, add to wishlist, ingredients and shelf life. Each product page sets its own title and social-sharing metadata. Unknown products return a proper 404 page. |
| `/cart` | Cart with quantity changes, item removal and an order summary, linking to checkout. |
| `/checkout` | Delivery details and cash-on-delivery payment. Signed-out visitors are sent to sign in and brought back afterwards. |
| `/orders` | The signed-in customer's orders with their status. |
| `/orders/[orderId]` | One order: items, total, delivery address and payment status. Shows a thank-you message right after ordering. Customers can only open their own orders. |
| `/admin/orders` | Admins only: every order with customer and delivery details, filterable by status, with controls to move each order along. |
| `/wishlist` | Saved products that can be removed or added to the cart. |
| `/auth/signin`, `/auth/signup` | Sign-in and registration forms. |
| `/about`, `/help` | Information pages. |
| `/contact` | Contact form that emails the shop owner. |
| `/sitemap.xml`, `/robots.txt` | Generated for search engines. The sitemap lists every product page. |

The navbar has links to every page, cart and wishlist counters, and a language switcher. When someone is signed in, it shows **My Orders**, **Admin** (for admins only), their name and **Sign Out**. On phones, the menu button opens a drop-down menu with the same links.

### Products
- **Stored in the database** (`Product` table) with name, description, category, price, base weight, stock, a "coming soon" flag, images, ingredients, shelf life and display order.
- **Starting catalogue:** 14 products (10 pickles, 4 day-to-day items) in `prisma/seed-data/products.json`. `npx prisma db seed` loads them. It only adds missing products, so re-running it never undoes price or stock changes.
- **Changing products:** use Prisma Studio (`npx prisma studio`) to edit prices, descriptions or stock, or the admin stock endpoint described below. The shop and product pages read the database on every request, so changes show immediately.

### Prices and stock
- **Price by weight:** each product's price is for its base pack weight (for example $18.99 for 500g). Customers can order the base weight or 500g, 1kg, 2kg, 3kg, 5kg or 10kg, and the price scales with the weight. Prices are calculated in whole cents and grams, so there are no rounding errors.
- **Stock is counted in packs** of the base weight. An order line takes enough packs to cover its weight, rounded up, so the shop can never oversell. For example, 1kg of a 400g product takes 3 packs.
- The same price rules (`src/lib/pricing.ts`) run in the browser and on the server, so the prices customers see match what they are charged.

### Cart and wishlist
- Stored in the browser's `localStorage`, so they survive page reloads without an account. The navbar shows a badge with the item count for each.
- The cart remembers prices from when items were added. Checkout always re-prices everything from the database.

### Checkout (cash on delivery)
1. The customer signs in, opens checkout and enters their name, phone number, address, postcode and optional delivery notes. Payment is cash on delivery and delivery is free.
2. The order summary is priced by the server (`POST /api/checkout/quote`). Items that are out of stock, coming soon, or ordered in larger amounts than the stock allows are flagged, and the order cannot be placed until the cart is fixed.
3. Placing the order (`POST /api/orders`) re-checks everything on the server. Prices sent by the browser are ignored. In a single database transaction, the server takes the stock and creates the order with a snapshot of each item's name, weight and price. Two customers ordering the last items at the same moment cannot both succeed.
4. The customer sees a confirmation page with the amount to have ready in cash, and the cart is emptied.
5. If email is configured, the customer gets a confirmation email and the shop owner (`CONTACT_TO_EMAIL`) gets a new-order alert. Emails are sent after the response, and a failed email never affects the order.

### Managing orders (admin)
- Give an account admin access with `npm run make-admin -- you@example.com`, then sign out and in again.
- `/admin/orders` lists orders newest first, with tabs per status. It shows the customer's name, phone (tap to call), email, delivery address, notes, items with packaging notes, and the amount to collect.
- **Order statuses:**
  - **Placed** (new)
  - **Confirmed**
  - **On its way**
  - **Delivered and paid:** marking an order delivered records the cash as collected.
  - **Cancelled:** puts the items back into stock.

  Delivered orders cannot be cancelled, and cancelled orders cannot be changed.
- Admin rights are checked against the database on every request, so removing someone's admin role takes effect immediately.

### Accounts
- **Registration** (`POST /api/auth/register`) checks the name, email and password, then stores the password as a bcrypt hash. The plain password is never saved. Passwords must be 8 to 72 bytes long. Emails are stored in lower case, so `Name@Example.com` and `name@example.com` are the same account.
- **Sign-in** uses NextAuth (Auth.js v5) with email and password. A wrong password and an unknown email give the same error and take the same time, so the sign-in form cannot be used to find out which emails have accounts. After registering, the sign-in page confirms the account was created. Sign-in returns people to where they were going (for example, checkout). Only addresses on this site are accepted for that, so a crafted link cannot redirect people elsewhere.
- **Sessions** are signed tokens (JWT) that last 30 days. The user's `role` is `customer` or `admin`.

### Back-in-stock notifications
1. On an unavailable product, the customer leaves an email address and/or phone number. `POST /api/notify` saves the request in the database and ignores duplicates.
2. `POST /api/admin/product/update` sets a product's stock (in packs) and "coming soon" flag in the database. If the product can be bought afterwards, every waiting customer gets an email and/or SMS. `POST /api/notify/trigger` sends the alerts without changing stock.
3. Both endpoints require the `x-admin-token` header to match `ADMIN_NOTIFY_TOKEN`.

### Follow-up marketing
- `POST /api/visitor/track` records a visitor (by phone, email or session ID) and the product they viewed.
- `POST /api/marketing/send-delayed` is meant to run on a schedule (for example, an hourly cron job). It sends one marketing SMS or email to visitors who visited more than 30 minutes ago and have not been messaged yet, 50 at a time. It requires the `x-cron-secret` header to match `CRON_SECRET`.
- No page calls the tracking endpoint yet (see Known gaps).

### Contact form
`POST /api/contact` validates the name, email and message, escapes any HTML, and emails the message to `CONTACT_TO_EMAIL`. If no email provider is configured, it logs the message on the server and still reports success to the visitor.

### Email and SMS delivery
`src/lib/notify.ts` holds two helpers used by all the features above:
- `sendEmail()` uses SendGrid if it is configured and falls back to Resend.
- `sendSms()` uses Twilio.

Both call the providers' REST APIs directly with `fetch`, so no provider SDK packages are installed.

### Database
The Prisma schema (`prisma/schema.prisma`) defines these tables, created by five migrations:

| Area | Tables | In use? |
|---|---|---|
| Accounts | `User` (including `passwordHash` and `role`), `Account`, `Session`, `VerificationToken` | Yes (`User`); the others are for future sign-in methods such as Google |
| Shop | `Product`, `Order` (with delivery details and payment status), `OrderItem` (with price snapshot and packs taken) | Yes |
| Shop (future) | `WishlistItem`, `Courier` | Not yet: the wishlist lives in the browser |
| Translations | `Language`, `LanguageText` | Not yet |
| Notifications and marketing | `AvailabilitySubscription`, `VisitorEngagement` | Yes |

### Text and translations
- All UI text goes through text keys so it can be translated later. Text comes from `src/lib/languageService.ts` (navbar, home page and other pages that use the `useLanguage` hook) and `src/locales/en.json` (shop filters, notify form, pagination, marketing messages). The new checkout and order pages use plain English for now.
- Only English exists so far. The language switcher in the navbar is in place and shows "More languages coming soon".

### SEO and performance
- Page titles and descriptions per page, plus Open Graph and Twitter metadata per product. Checkout, order and admin pages are marked "noindex" so search engines skip them.
- Generated `sitemap.xml` (from the database) and `robots.txt`.
- `next.config.ts` serves images as AVIF/WebP and optimises package imports.
- `GET /api/placeholder/[width]/[height]` returns a grey SVG placeholder image, cached for a year, until real product photos are added.

---

## Change history

### 17 December 2026: checkout and products in the database
- Products moved from a code file into the database, with a seed script for the starting catalogue.
- Cash-on-delivery checkout, order confirmation, My Orders, and an admin orders page with status changes.
- Stock is taken when an order is placed and put back when it is cancelled. Two orders at the same moment cannot oversell.
- The admin stock endpoint now saves stock in the database. Back-in-stock alerts include the product name, and requests for unknown products are rejected.
- Price calculations moved to whole cents and grams. Before, some prices came out a cent short, for example $42.47 instead of $42.48.
- Sign-in returns customers to checkout, and the "account created" message now shows.
- The cart no longer risks saving an empty cart over the real one while the page loads.

### 17 December 2026: sign-in and build fixes
- Passwords are saved as bcrypt hashes and checked at sign-in. Before, any password was accepted.
- The production build passes. Fixed TypeScript and ESLint errors, a product-page crash, invalid cache settings on three pages, and the shop page's missing Suspense boundary.
- Working mobile menu. The navbar shows the signed-in user. All server code shares one database client.
- The never-migrated `VisitorEngagement` table is now created. The Prisma tool is a project dependency, and `npm install` generates the database client.
- Added [SETUP.md](SETUP.md).

---

## Tech stack

| Layer | Technology | What it does in this project |
|---|---|---|
| Framework | **Next.js 15.4** (App Router) | One project holds the pages, layouts and API endpoints. Each folder under `src/app` becomes a URL. Pages that show products or orders are rendered on the server for each request, so stock and statuses are always current. The dev server uses Turbopack for fast reloads. |
| UI library | **React 19.1** | Builds the interface from components. Server components load data; client components (`'use client'`) handle clicks and forms. Cart, wishlist, language and session state are shared through React Context. |
| Language | **TypeScript 5** | Adds static types to both the front end and the API code, so many mistakes are caught before the code runs. `@/` is a shortcut for `src/`. |
| Styling | **Tailwind CSS 4** | Styles are written as utility classes directly in the markup (for example `bg-green-600 px-4`), so there are almost no separate CSS files. |
| Font | **Inter** via `next/font` | The font is downloaded at build time and served by the site itself, which avoids layout shifts while it loads. |
| Database | **SQLite** | A single-file database that needs no server, which keeps local development simple. Moving to PostgreSQL later only needs a change to `schema.prisma` and `DATABASE_URL`. |
| Database access | **Prisma 6.12** | The data model is written once in `schema.prisma`. Prisma generates a typed client for queries, manages migrations (versioned database changes) and runs the seed script. Transactions keep orders and stock consistent. |
| Authentication | **NextAuth.js (Auth.js) v5 beta** + `@auth/prisma-adapter` | Handles sign-in, sign-out and sessions through `/api/auth/*`. The adapter connects it to the database through Prisma. |
| Password hashing | **bcryptjs** | Hashes passwords with bcrypt (cost 12), which is deliberately slow to make stolen hashes hard to crack. Pure JavaScript, so it needs no native build tools. |
| Email | **SendGrid** or **Resend** | Sends order confirmations, new-order alerts, contact-form messages, back-in-stock alerts and marketing emails. |
| SMS | **Twilio** | Sends back-in-stock alerts and marketing texts. |
| Code quality | **ESLint 9** with `eslint-config-next` | Checks the code for common mistakes and Next.js best practices (`npm run lint`). |

---

## Project structure

```
rajpickles/
├── prisma/
│   ├── schema.prisma          Data model
│   ├── migrations/            Versioned database changes
│   ├── seed.mjs               Loads the starting products (npx prisma db seed)
│   ├── seed-data/products.json  The starting product catalogue
│   └── make-admin.mjs         Gives an account admin access (npm run make-admin -- email)
├── public/                    Static files (icons)
├── src/
│   ├── app/                   Pages and API endpoints (one folder per URL)
│   │   ├── api/               Server endpoints: auth, checkout quote, orders, admin, contact, notify, marketing, placeholder
│   │   ├── shop/  product/  cart/  checkout/  orders/  admin/orders/  wishlist/  auth/  about/  contact/  help/
│   │   ├── layout.tsx         Shared layout: navbar plus session, language, wishlist and cart providers
│   │   ├── sitemap.ts         Generates sitemap.xml
│   │   └── robots.ts          Generates robots.txt
│   ├── components/            Navbar, language switcher, notify form, price filter, pagination, order status badge
│   ├── contexts/              Cart and wishlist state
│   ├── hooks/useLanguage.ts   Hook for reading translated text
│   ├── lib/
│   │   ├── pricing.ts         Price, weight and stock rules (shared by browser and server)
│   │   ├── products.ts        Loads products from the database
│   │   ├── orders.ts          Checkout checks, pricing, placing orders, order emails
│   │   ├── order-status.ts    Order statuses and labels
│   │   ├── session.ts         Current user and admin checks
│   │   └── …                  Auth setup, Prisma client, validation, email/SMS, HTML escaping, language service
│   ├── locales/en.json        English UI text
│   └── types/                 Shared TypeScript types (product, session)
├── .env.example               Template for environment variables
├── SETUP.md                   How to run the project on a new computer
└── next.config.ts             Next.js settings
```

---

## Environment variables

Copy `.env.example` to `.env` and fill in the values. The `.env` file is ignored by git. [SETUP.md](SETUP.md) explains each step.

| Variable | Needed for |
|---|---|
| `AUTH_SECRET` | **Required.** Signs session tokens. Without it, sign-in fails |
| `AUTH_TRUST_HOST` | Set to `true` when running a production build outside Vercel |
| `NEXT_PUBLIC_SITE_URL` | Links in emails and SMS, the sitemap and social-sharing metadata |
| `DATABASE_URL` | Database location (`file:./dev.db` creates `prisma/dev.db`) |
| `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL` | Sending email through SendGrid (preferred) |
| `RESEND_API_KEY` | Sending email through Resend (fallback) |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Where contact-form messages and new-order alerts go, and who they come from |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_PHONE` | Sending SMS |
| `ADMIN_NOTIFY_TOKEN` | Protecting the admin stock-update and notify-trigger endpoints |
| `CRON_SECRET` | Protecting the scheduled marketing endpoint |

Email and SMS are optional for local development. Left blank, orders still work (without emails), and the contact form logs messages to the server console.

Example: set a product's stock to 10 packs and alert everyone waiting for it.

```bash
curl -X POST http://localhost:3000/api/admin/product/update \
  -H "Content-Type: application/json" \
  -H "x-admin-token: <ADMIN_NOTIFY_TOKEN>" \
  -d '{"productId":"pickle-avla","stock":10,"comingSoon":false}'
```

---

## Known gaps and next steps

1. **No online payment.** Cash on delivery is the only option. Card payments (for example, Stripe) can be added later as a second payment method.
2. **Delivery is always free and goes anywhere.** There is no delivery fee, minimum order or check that a postcode is in your delivery area.
3. **No product editing in the site.** Prices, descriptions and stock are changed with Prisma Studio or the stock endpoint. An admin products page would make this easier.
4. **Customers are not emailed when an order's status changes,** and they cannot cancel an order themselves. They can see the status under My Orders.
5. **Currency is shown as "$".** If the shop is in the UK, change `CURRENCY_SYMBOL` and `CURRENCY_CODE` in `src/lib/pricing.ts` (and the prices in the database) to pounds.
6. **Money is stored as decimal numbers.** Calculations are done in whole cents, but storing whole cents in the database would be safer long term.
7. **Visitor tracking is not connected.** No page calls `/api/visitor/track` yet, so the follow-up marketing has no one to message. Before connecting it, add a clear marketing-consent checkbox: UK and EU rules require consent before sending marketing texts or emails.
8. **Only English.** The UI text lives in two places (`languageService.ts` and `en.json`), and the new checkout and order pages use plain text. These should be merged before more languages are added.
9. **Password reset is missing.** The "Forgot your password?" link and the "Remember me" checkbox on the sign-in page do nothing yet. Password reset needs email sending to be configured.
10. **No automated tests in the repository.** The checkout flow was tested end to end by hand (37 checks), but those checks are not part of the project yet.
11. **Three lint warnings remain** (React hook dependency hints and one unused variable). They do not stop the build.
