# rajpickles
Pickles website

An online shop for traditional Indian pickles and everyday cooking items, built with Next.js, React, TypeScript, Tailwind CSS, Prisma (SQLite) and NextAuth.

- **[SETUP.md](SETUP.md)**: step-by-step guide to running the project on a new computer.
- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)**: what has been built, the tech stack, and known gaps.

## Quick start

For someone who already has Git and Node.js 20+ installed:

```bash
git clone https://github.com/idrisMandsaurwala/rajpickles.git
cd rajpickles
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# edit .env and set AUTH_SECRET (see SETUP.md, step 4)
npx prisma migrate dev
npm run dev                 # http://localhost:3000
```
