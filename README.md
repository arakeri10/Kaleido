# ece-webtech-107

Next.js app for portfolios.

## Scripts

```bash
npm install
npm run dev    # start the dev server on http://localhost:3000
npm run build  # build for production
npm start      # serve the production build on http://localhost:3000 (run npm run build first)
npm test       # build, then run the mocha + supertest route tests
npm run lint   # run ESLint
```

## Project structure

```
app/
├── layout.tsx              # root layout: Header + page content
├── page.tsx                # /
├── dashboard/page.tsx      # /dashboard
├── portfolios/
│   ├── page.tsx            # /portfolios
│   └── [id]/page.tsx       # /portfolios/:id
├── themes/
│   ├── page.tsx            # /themes
│   └── [theme]/page.tsx    # /themes/:theme
└── users/
    ├── page.tsx            # /users
    └── [id]/page.tsx       # /users/:id
components/
└── Header.tsx              # site title + navigation links
styles/
└── globals.css             # Tailwind import
test/
├── routes.test.js          # route tests (mocha + supertest)
├── app.test.js             # endpoint specification (I/O)
└── helpers/
    └── fixtures.js         # shared test data
```

The full input / output specification of every endpoint is in `test/app.test.js`.
