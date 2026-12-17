# RajPickles: Project Overview

RajPickles is an online shop for traditional Indian pickles and everyday cooking items. This document covers what has been built so far, what each part of the tech stack does and why it is used, and what is still unfinished.

To run the project on a computer, follow [SETUP.md](SETUP.md).

**Status (17 December 2026):** working storefront prototype. Browsing, search, cart, wishlist, accounts with password sign-in, the contact form and back-in-stock alerts work, and the production build passes. Checkout and multi-language support are not finished yet (see [Known gaps](#known-gaps-and-next-steps)).

---

## What has been built

### Pages

| Route | What it does |
|---|---|
| `/` | Home page with a hero banner, the two product categories and a "why choose us" section. |
| `/shop` | Product catalogue with category tabs (Pickles / Day-to-day items), text search, a price range filter, sorting by price or name, and pagination. Out-of-stock and coming-soon items show a "Notify me" form. |
| `/product/[productId]` | Product detail page with an image gallery, weight options (price scales with weight), a packaging note, add to cart, add to wishlist, ingredients and shelf life. Each product page sets its own title and social-sharing metadata (Open Graph and Twitter cards). |
| `/cart` | Cart with quantity changes, item removal and an order summary. "Proceed to checkout" is a placeholder for now. |
| `/wishlist` | Saved products that can be removed or added to the cart. |
| `/auth/signin`, `/auth/signup` | Sign-in and registration forms. |
| `/about`, `/help` | Information pages. |
| `/contact` | Contact form that emails the shop owner. |
| `/sitemap.xml`, `/robots.txt` | Generated for search engines. The sitemap lists every product page. |

The navbar has links to every page, cart and wishlist counters, and a language switcher. It shows the signed-in customer's name and a Sign Out button. On phones, the menu button opens a drop-down menu with the same links.

### Shopping
- **Catalogue:** 14 products (10 pickles, 4 day-to-day items), defined in `src/data/productData.ts`. Each product has a price for a base weight, stock level, ingredients, shelf life and an optional "coming soon" flag.
- **Cart and wishlist:** stored in the browser's `localStorage`, so they survive page reloads without an account. The navbar shows a badge with the item count for each.
- **Price by weight:** when a customer picks a different weight on the product page, the price scales from the base weight (for example, 1kg costs twice the 500g price).

### Accounts
- **Registration** (`POST /api/auth/register`) checks the name, email and password, then stores the password as a bcrypt hash. The plain password is never saved. Passwords must be 8 to 72 bytes long (bcrypt ignores anything past 72 bytes). Emails are stored in lower case, so `Name@Example.com` and `name@example.com` are the same account.
- **Sign-in** uses NextAuth (Auth.js v5) with email and password. It compares the password with the stored hash. A wrong password and an unknown email give the same error and take the same time, so the sign-in form cannot be used to find out which emails have accounts.
- **Sessions** are signed tokens (JWT) that last 30 days and carry the user's ID and `role` (`customer` or `admin`).

### Back-in-stock notifications
1. On an unavailable product, the customer leaves an email address and/or phone number. `POST /api/notify` saves the request in the database and ignores duplicates.
2. When an admin marks the product as back in stock with `POST /api/admin/product/update` (or triggers it by hand with `POST /api/notify/trigger`), every waiting customer gets an email and/or SMS. Each request is then marked `sent` or `failed`.
3. Both admin endpoints require the `x-admin-token` header to match `ADMIN_NOTIFY_TOKEN`.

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
The Prisma schema (`prisma/schema.prisma`) defines these tables, created by four migrations:

| Area | Tables |
|---|---|
| Accounts | `User` (including `passwordHash`), `Account`, `Session`, `VerificationToken` |
| Shop | `Product`, `Order`, `OrderItem`, `WishlistItem`, `Courier` |
| Translations | `Language`, `LanguageText` |
| Notifications and marketing | `AvailabilitySubscription`, `VisitorEngagement` |

Only users, back-in-stock requests and visitor records are written to the database today. The product, order and wishlist tables are ready but not used yet: products come from the static data file, and the cart and wishlist live in the browser.

### Text and translations
- All UI text goes through text keys so it can be translated later. Text comes from `src/lib/languageService.ts` (navbar, home page and other pages that use the `useLanguage` hook) and `src/locales/en.json` (shop filters, notify form, pagination, marketing messages).
- Only English exists so far. The language switcher in the navbar is in place and shows "More languages coming soon".

### SEO and performance
- Page titles and descriptions per page, plus Open Graph and Twitter metadata per product.
- Generated `sitemap.xml` and `robots.txt`, plus the About and Help pages, are cached and refreshed daily.
- `next.config.ts` serves images as AVIF/WebP and optimises package imports.
- `GET /api/placeholder/[width]/[height]` returns a grey SVG placeholder image, cached for a year, until real product photos are added.

---

## Changes on 17 December 2026

**Sign-in and accounts**
- Passwords are now saved as bcrypt hashes and checked at sign-in. Before this, any password was accepted.
- Emails are stored in lower case. The minimum password length is now 8 characters.
- The navbar shows who is signed in and has a Sign Out button.

**Build and code fixes**
- The production build (`npm run build`) passes. Fixed along the way:
  - all TypeScript errors
  - all ESLint errors
  - a React hook called after an early return on the product page, which could crash the page
  - invalid cache settings on the Contact, About and Help pages
  - the shop page's missing Suspense boundary
- All server code now uses the shared database client in `src/lib/prisma.ts`.
- The mobile menu button now opens a working menu.

**Database**
- The `VisitorEngagement` table was in the schema but had never been migrated. It is now created by the `add_user_password_hash` migration, so visitor tracking works on a fresh database.

**Setup**
- The Prisma command-line tool is now a project dependency, pinned to the same version as the Prisma client.
- `npm install` now generates the database client automatically.
- `.env.example` now includes `AUTH_SECRET` and leaves the optional email and SMS keys blank.
- Added [SETUP.md](SETUP.md), a step-by-step guide for running the project on a new computer.

---

## Tech stack

| Layer | Technology | What it does in this project |
|---|---|---|
| Framework | **Next.js 15.4** (App Router) | One project holds the pages, layouts and API endpoints. Each folder under `src/app` becomes a URL. Pages are rendered on the server, which helps search engines index them. The dev server uses Turbopack for fast reloads. |
| UI library | **React 19.1** | Builds the interface from components. Interactive parts are client components (`'use client'`). Cart, wishlist, language and session state are shared through React Context. |
| Language | **TypeScript 5** | Adds static types to both the front end and the API code, so many mistakes are caught before the code runs. `@/` is a shortcut for `src/`. |
| Styling | **Tailwind CSS 4** | Styles are written as utility classes directly in the markup (for example `bg-green-600 px-4`), so there are almost no separate CSS files. |
| Font | **Inter** via `next/font` | The font is downloaded at build time and served by the site itself, which avoids layout shifts while it loads. |
| Database | **SQLite** | A single-file database that needs no server, which keeps local development simple. Moving to PostgreSQL later only needs a change to `schema.prisma` and `DATABASE_URL`. |
| Database access | **Prisma 6.12** | The data model is written once in `schema.prisma`. Prisma generates a typed client for queries and manages migrations (versioned database changes). `src/lib/prisma.ts` holds the single shared client. |
| Authentication | **NextAuth.js (Auth.js) v5 beta** + `@auth/prisma-adapter` | Handles sign-in, sign-out and sessions through `/api/auth/*`. The adapter connects it to the database through Prisma. |
| Password hashing | **bcryptjs** | Hashes passwords with bcrypt (cost 12), which is deliberately slow to make stolen hashes hard to crack. Pure JavaScript, so it needs no native build tools. |
| Email | **SendGrid** or **Resend** | Sends contact-form messages, back-in-stock alerts and marketing emails. |
| SMS | **Twilio** | Sends back-in-stock alerts and marketing texts. |
| Code quality | **ESLint 9** with `eslint-config-next` | Checks the code for common mistakes and Next.js best practices (`npm run lint`). |

---

## Project structure

```
rajpickles/
├── prisma/
│   ├── schema.prisma          Data model
│   └── migrations/            Versioned database changes
├── public/                    Static files (icons)
├── src/
│   ├── app/                   Pages and API endpoints (one folder per URL)
│   │   ├── api/               Server endpoints (auth, contact, notify, marketing, admin, placeholder)
│   │   ├── shop/  product/  cart/  wishlist/  auth/  about/  contact/  help/
│   │   ├── layout.tsx         Shared layout: navbar plus session, language, wishlist and cart providers
│   │   ├── sitemap.ts         Generates sitemap.xml
│   │   └── robots.ts          Generates robots.txt
│   ├── components/            Navbar, language switcher, notify form, price filter, pagination
│   ├── contexts/              Cart and wishlist state
│   ├── data/productData.ts    Product catalogue
│   ├── hooks/useLanguage.ts   Hook for reading translated text
│   ├── lib/                   Auth setup, Prisma client, input validation, email/SMS helpers, language service
│   ├── locales/en.json        English UI text
│   └── types/                 Extra TypeScript types (adds id and role to the session)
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
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Where contact-form messages go and who they come from |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_PHONE` | Sending SMS |
| `ADMIN_NOTIFY_TOKEN` | Protecting the admin stock-update and notify-trigger endpoints |
| `CRON_SECRET` | Protecting the scheduled marketing endpoint |

Email and SMS are optional for local development: left blank, the contact form logs messages to the server console.

Example: mark a product as back in stock and alert everyone waiting for it.

```bash
curl -X POST http://localhost:3000/api/admin/product/update \
  -H "Content-Type: application/json" \
  -H "x-admin-token: <ADMIN_NOTIFY_TOKEN>" \
  -d '{"productId":"pickle-mango-rai","stock":10,"comingSoon":false}'
```

---

## Known gaps and next steps

These need a decision or new features rather than a fix:

1. **Checkout is simulated.** No order is saved and no payment is taken. This needs a choice of payment method (for example, Stripe or cash on delivery).
2. **Products are not in the database.** The catalogue is a static file, so the admin stock update sends the alerts but does not change any stock level. Moving products into the `Product` table would also make checkout possible, because orders link to products.
3. **Visitor tracking is not connected.** No page calls `/api/visitor/track` yet, so the follow-up marketing has no one to message. Before connecting it, add a clear marketing-consent checkbox: UK and EU rules require consent before sending marketing texts or emails.
4. **Only English.** The UI text lives in two places (`languageService.ts` and `en.json`) and should be merged before more languages are added. The `Language` tables are ready for this.
5. **Password reset is missing.** The "Forgot your password?" link and the "Remember me" checkbox on the sign-in page do nothing yet. Password reset needs email sending to be configured.
6. **The sign-up confirmation is not shown.** After registering, the sign-in page receives an "Account created" message in its URL but does not display it.
7. **No automated tests.**
8. **Six lint warnings remain** (two unused variables and four React hook dependency hints). They do not stop the build.
