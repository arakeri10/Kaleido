# Project Name: Portfolio

> A platform where anyone can create a portfolio in minutes, share it with a single link, and browse what other creators are building.

- **Team Members:**
  - Gaëtane Bach - gaetanebach
  - Aurélie Jolivet - aureliejlvt
  - Raphaël Perroy - arakeri10
- **Deployed URL:** Not deployed yet

### Tech Stack

- **Next.js 16** (App Router, Server Components, Suspense streaming, ISR)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Supabase** (Auth + Database): planned, not integrated yet
- **Mocha + Supertest**: route tests, run in GitHub Actions on every push / PR to `main`

### Run Locally

Prerequisites: Node.js 24 or later, npm.

```bash
npm install
npm run dev    # start the dev server on http://localhost:3000
npm run build  # build for production
npm start      # serve the production build on http://localhost:3000 (run npm run build first)
npm test       # build, then run the mocha + supertest route tests
npm run lint   # run ESLint
```

### Pages

| Route              | Content                                                    | Rendering         |
| ------------------ | ---------------------------------------------------------- | ----------------- |
| `/`                | Landing page: pitch, popular portfolios, themes, steps     | SSG               |
| `/dashboard`       | Personal space: my portfolios and statistics               | SSR + Streaming   |
| `/portfolios`      | List of all portfolios                                     | SSR               |
| `/portfolios/[id]` | Portfolio details with a like button                       | ISR + Hydration   |
| `/themes`          | Catalog of portfolio categories (in progress)              | SSG               |
| `/themes/[theme]`  | Portfolios of one category (in progress)                   | SSG + Hydration   |
| `/users`           | List of users                                              | SSR               |
| `/users/[id]`      | Public user profile with their portfolios                  | ISR               |
| `/login`           | Sign in page (placeholder until Supabase Auth)             | -                 |

### Project Structure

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
lib/
└── supabase.ts             # single Supabase client
supabase/
├── config.toml             # local Supabase config
├── migrations/             # database schema and RLS policies (versioned)
└── seed.sql                # dummy rows loaded by `supabase db reset`
test/
├── routes.test.js          # route tests (mocha + supertest)
├── app.test.js             # endpoint specification (I/O)
└── helpers/
    └── fixtures.js         # shared test data
```

The reasons behind each rendering strategy are detailed in `docs/RENDERING.md`.

---

## 1. Concept & User Experience

### Key Features (UI/UX)

*Provide a few screenshots or a short animated GIF demonstrating some of the key features of your application.*

[INSERT SCREENSHOTS/GIFS HERE]

- **Landing page** with a hero section, the 3 most liked portfolios, links by category and a "How it works" section.
- **Responsive header and navigation**: the active page is highlighted.
- **Color theme switcher** in the footer (Console, Cyan nuit, Bleu de travail). The choice is saved in `localStorage` and applied before the first paint, so the page never flashes the default theme.
- **Dashboard** with cards and loading skeletons while data is streamed in.
- **Accessibility**: keyboard support (Escape, focus handling), ARIA attributes, `motion-reduce` variants on animations.

---

## 2. Full-Stack Functionality

### Authentication

- [ ] Sign-up implemented
- [ ] Sign-in implemented
- [ ] Sign-out implemented
- [ ] The UI updates based on user state

**Notes**: A `/login` page exists as a placeholder. Supabase Auth (GitHub OAuth preferred) has not been integrated yet.

**Self-Evaluation:**: Not started.

### CRUD Operations

- **Main Resource:** Portfolios
- [ ] Create
- [x] Read
- [ ] Update
- [ ] Delete

**Notes**: Portfolios can be listed (`/portfolios`, `/dashboard`, home page) and viewed in detail (`/portfolios/[id]`). For now the data comes from mock files (`utils/portfolios.ts`, `app/users/data.ts`), not from a database.

**Self-Evaluation:**: Read works on mock data. Create, Update and Delete will come with Supabase.

### Data Relationships

- **Tables Involved:** Users and Portfolios (one user owns many portfolios)
- [ ] Relationship implemented

**Notes**: The relationship already exists in the mock data: each user has a list of portfolios, shown on their profile page (`/users/[id]`) and on the home page (portfolio + author). It is not a database relationship yet.

**Self-Evaluation:**: Modeled in the mock data, still to be created in Supabase.

### Search & Filtering

- [ ] Search implemented
- [ ] Filter implemented, available options: by category (planned, through `/themes/[theme]`)

**Notes**: Each portfolio has a category (Tech, Design, Photo, Art, Fashion). The `/themes/[theme]` routes exist, but they don't filter the list yet.

**Self-Evaluation:**: Not started.

### External API Integration

- **API Used:** None yet
- **Data fetched:** -

**Notes**:

**Self-Evaluation:**: Not started.

---

## 3. Engineering & Architecture

### Database Schema

*Provide a screenshot of your Supabase Table Editor or a text description of your tables and relationships.*

[INSERT SCHEMA SCREENSHOT HERE]

**Notes**: Planned schema, based on the current mock data:

- `users`: `id`, `name`, `job`, `bio`
- `portfolios`: `id`, `user_id` (→ `users.id`), `title`, `description`, `theme`, `likes`

**Self-Evaluation:**: The database is not created yet.

### Row Level Security (RLS)

*Provide a screenshot of the **Supabase Authentication > Policies** dashboard showing your active policies. This is mandatory.*

[INSERT RLS DASHBOARD SCREENSHOT HERE]

**Notes**: Not configured yet. Planned policies: anyone can read portfolios, only the owner can create, edit or delete their own.

**Self-Evaluation:**: Not started.

### Server vs. Client Components

*Identify one significant Server Component and one Client Component in your app.*

**Server Component:** `app/dashboard/page.tsx`
    - *Why?* It renders on the server for every request (`connection()`) and streams its slow parts: the portfolios and stats sections load inside `<Suspense>`, so the page shows right away with skeletons, then fills in.

**Client Component:** `app/portfolios/[id]/LikeButton.tsx`
    - *Why?* It needs React state (`useState`) and an `onClick` handler. Only this button is hydrated, the rest of the portfolio page stays static (ISR). `components/ThemeSwitcher.tsx` is another example: it reads `localStorage` and listens to keyboard and click events.

---

## 4. Self-Reflection & Feedback

*This section must be completed **individually** by each team member.*

### Proudest Achievement

*What is the technically most difficult or most polished feature you built?*

Gaëtane Bach: [Your answer here]

Aurélie Jolivet: [Your answer here]

Raphaël Perroy: [Your answer here]

### What Would You Improve?

*If you had more time, what would you add or improve in your project?*

Gaëtane Bach: [Your answer here]

Aurélie Jolivet: [Your answer here]

Raphaël Perroy: [Your answer here]

### Course Feedback (Bonus)

*What did you enjoy about this course? What could be improved for next year?*

Gaëtane Bach: [Your answer here]

Aurélie Jolivet: [Your answer here]

Raphaël Perroy: [Your answer here]
