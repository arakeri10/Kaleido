# Architecture

Pages, layouts and components of Kaleido (lab 5). The rendering strategy of each page is in [RENDERING.md](./RENDERING.md).

## Routes

| Route             | Content                                      | Static or dynamic route? |
| ----------------- | -------------------------------------------- | ------------------------ |
| `/`               | Landing page                                 | static                   |
| `/login`          | Sign in and sign up                          | static                   |
| `/dashboard`      | Personal space: my portfolios and stats      | static                   |
| `/portfolios`     | List of all portfolios                       | static                   |
| `/portfolios/:id` | One portfolio                                | dynamic                  |
| `/users`          | List of users                                | static                   |
| `/users/:id`      | One user profile                             | dynamic                  |
| `/auth/callback`  | Return from GitHub / Discord (route handler) | static                   |

**URL parameter:** [Why `:id`, and not a slug? Justify the choice.]

## Layout and pages

- **Root layout** (`app/layout.tsx`): [What every page shares.]
- **Each page**: [What belongs to each page only.]

## Components

| Component | File | Role |
| --------- | ---- | ---- |
| [Name]    | [`components/...`] | [What it does] |
