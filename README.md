# ece-webtech-107

Express API for portfolios.

## Scripts

```bash
npm install
npm start      # start the server on http://localhost:8080 (PORT env var to change it)
npm run dev    # start with nodemon (restarts on file change)
npm test       # run the mocha + supertest tests
```

## Project structure

```
src/
├── index.js            # entry point: starts the HTTP server
├── app.js              # express app: middleware + routers
├── routes/
│   ├── index.js        # /, /hello
│   ├── articles.js     # /articles/:articleId
│   ├── portfolios.js   # /Portfolios, /Portfolios/:id
│   ├── themes.js       # /Portfolio/Themes?theme=
│   └── users.js        # /Users, /Users/:id
├── models/
│   ├── portfolio.js    # portfolio validation + data access
│   └── user.js         # user validation, password hashing + data access
└── db/
    └── database.js     # in-memory data
test/
├── app.test.js         # endpoint specification (I/O) + / tests
├── portfolio.test.js   # /Portfolios tests
├── theme.test.js       # /Portfolio/Themes tests
├── users.test.js       # /Users tests
└── helpers/
    └── fixtures.js     # shared test data
```

The full input / output specification of every endpoint is in `test/app.test.js`.
