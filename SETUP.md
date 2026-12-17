# Setting up RajPickles on a new computer

These steps take a fresh laptop from nothing to the site running at http://localhost:3000. Allow about 10 minutes, most of it downloads.

Commands are shown for **Windows (PowerShell)**. Where macOS or Linux differ, the alternative is given.

---

## 1. Install the tools (once per computer)

| Tool | Why it is needed | Download |
|---|---|---|
| **Git** | Downloads the code from GitHub and tracks changes | https://git-scm.com/downloads |
| **Node.js 20 or newer** (the LTS version) | Runs the project. Includes `npm`, which installs the project's packages | https://nodejs.org |
| VS Code (optional) | Code editor | https://code.visualstudio.com |

After installing, **open a new terminal** and check both are available:

```powershell
git --version     # any recent version
node --version    # must be v20 or higher
npm --version
```

---

## 2. Download the code

```powershell
git clone https://github.com/idrisMandsaurwala/rajpickles.git
cd rajpickles
```

If GitHub asks you to sign in, use the GitHub account that has access to the repository.

---

## 3. Install the project's packages

```powershell
npm install
```

This downloads everything listed in `package.json` into a `node_modules` folder. It also runs `prisma generate` automatically, which builds the database client the code uses. The first run takes a few minutes.

---

## 4. Create your `.env` settings file

The `.env` file holds settings and secrets. It is **never committed to git**, so every computer needs its own copy.

```powershell
Copy-Item .env.example .env      # macOS / Linux: cp .env.example .env
```

Then open `.env` in an editor and change one value:

1. **`AUTH_SECRET`** (required, otherwise sign-in does not work). Generate a random value:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
   Paste the output after `AUTH_SECRET=`, in quotes, for example `AUTH_SECRET="k3J9...="`.

Everything else can stay as it is for local development:

- **Email and SMS keys** (`SENDGRID_*`, `RESEND_API_KEY`, `TWILIO_*`) are optional. Left blank, the contact form prints messages in the terminal instead of emailing them. To send real emails or texts, copy your keys across by hand (for example, from a password manager). Do not put them in git.
- **`ADMIN_NOTIFY_TOKEN`** and **`CRON_SECRET`**: change them to long random values if you will call the admin or scheduled-marketing endpoints. Use the same command as for `AUTH_SECRET`.

---

## 5. Create the database

```powershell
npx prisma migrate dev
```

This creates `prisma/dev.db`, a local SQLite database file, with all the tables, and loads the starting product catalogue (14 products from `prisma/seed-data/products.json`).

The database is not stored in git, so each computer has its own. Accounts, orders and stock changes made on another laptop are not copied over.

If the shop page shows no products, run `npx prisma db seed`. It only adds products that are missing, so it is always safe to run.

---

## 6. Start the site

```powershell
npm run dev
```

Open **http://localhost:3000** in a browser. Changes to the code appear in the browser as you save. Press `Ctrl + C` in the terminal to stop the server.

---

## 7. Check that it works

1. The **Shop** page lists the products.
2. Go to **Sign In → Create new account** and register (the password needs at least 8 characters).
3. Sign in with the new account. The navbar should show your name, **My Orders** and a **Sign Out** button.
4. Add a product to the cart, open the cart and click **Proceed to Checkout**. Fill in a delivery address and place the order. It appears under **My Orders**.

---

## 8. Make yourself an admin (to manage orders)

Customers pay cash on delivery, so the shop owner needs to see and update orders. Register an account on the site first, then run:

```powershell
npm run make-admin -- you@example.com
```

Sign out and sign in again. An **Admin** link appears in the navbar and opens the orders page (`/admin/orders`). There you can mark each order as confirmed, on its way, delivered (which records the cash as paid) or cancelled (which puts the items back into stock).

---

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server at http://localhost:3000 |
| `npm run build` | Build the production version (also runs the lint and type checks) |
| `npm start` | Run the production build (run `npm run build` first) |
| `npm run lint` | Check the code for common mistakes |
| `npm run typecheck` | Check TypeScript types |
| `npx prisma migrate dev` | Apply database changes after pulling new code, or create a new migration after editing `prisma/schema.prisma` |
| `npx prisma db seed` | Add any missing products from `prisma/seed-data/products.json` (never changes existing ones) |
| `npm run make-admin -- you@example.com` | Give an account access to the admin orders page |
| `npx prisma studio` | Open a browser tool to view and edit the database, for example to change prices or stock |

## Getting the latest code later

```powershell
git pull                  # download the latest changes
npm install               # install any new packages
npx prisma migrate dev    # apply any new database changes
npx prisma db seed        # add any new products
npm run dev
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `node`, `npm` or `git` is "not recognized" | Close and reopen the terminal after installing. If it still fails, reinstall and make sure "Add to PATH" is ticked. |
| PowerShell says "running scripts is disabled on this system" when running `npm` or `npx` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then reopen the terminal. |
| `@prisma/client did not initialize yet` | Run `npx prisma generate`, then start the server again. |
| Sign-in always fails and the terminal shows a `MissingSecret` error | `AUTH_SECRET` is missing from `.env`. Add it (step 4) and restart `npm run dev`. |
| `npm start` sign-in fails with `UntrustedHost` | Add `AUTH_TRUST_HOST=true` to `.env`. This is only needed for production builds. |
| `Port 3000 is in use` | Stop the other program, or run `npm run dev -- -p 3001` and set `NEXT_PUBLIC_SITE_URL=http://localhost:3001` in `.env`. |
| Warning "Found multiple lockfiles" | There is a stray `package-lock.json` in a folder *above* the project. Delete that stray one, not the one inside `rajpickles`. |
| Database errors after pulling new code | Run `npx prisma migrate dev`. To start over with a fresh database, delete `prisma/dev.db` and run it again. |
| The shop shows no products | Run `npx prisma db seed`. |
| No **Admin** link after running `make-admin` | Sign out and sign in again. |

For what the project does and how it is built, see [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md).
