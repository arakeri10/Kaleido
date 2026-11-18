const http = require('http')
const assert = require('assert')
const next = require('next')
const request = require('supertest')
const { UNKNOWN_ID } = require('./helpers/fixtures')

// ids from supabase/seed.sql: the tests need a local Supabase started with this seed
const portfolioId = (n) => `aaaaaaaa-0000-0000-0000-00000000000${n}`
const ALEX_ID = '11111111-1111-1111-1111-111111111111'

// serves the built app: "npm test" runs "next build" first (see pretest in package.json)
const app = next({ dev: false })
let server

before(async function () {
    this.timeout(30000)
    await app.prepare()
    server = http.createServer(app.getRequestHandler())
})

after(() => app.close())

// text of the page's <h1>, without the <!-- --> comments React adds around dynamic values
const heading = (res) => res.text.replace(/<!--.*?-->/g, '').match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]

describe('GET /', () => {
    it('returns 200 and an html page', async () => {
        await request(server).get('/').expect('Content-Type', /html/).expect(200)
    })

    it('shows the 3 most liked portfolios only', async () => {
        const res = await request(server).get('/').expect(200)
        for (const n of [3, 4, 1]) {
            assert.match(res.text, new RegExp(`href="/portfolios/${portfolioId(n)}"`))
        }
        assert.doesNotMatch(res.text, new RegExp(`href="/portfolios/${portfolioId(5)}"`))
    })

    it('links to the portfolios filtered by theme', async () => {
        const res = await request(server).get('/').expect(200)
        assert.match(res.text, /href="\/portfolios\?theme=photo"/)
    })
})

describe('GET /dashboard', () => {
    it('redirects to /login when signed out', async () => {
        await request(server).get('/dashboard').expect(307).expect('Location', /\/login$/)
    })
})

describe('GET /dashboard/new', () => {
    it('redirects to /login when signed out', async () => {
        await request(server).get('/dashboard/new').expect(307).expect('Location', /\/login$/)
    })
})

describe('GET /dashboard/profile', () => {
    it('redirects to /login when signed out', async () => {
        await request(server).get('/dashboard/profile').expect(307).expect('Location', /\/login$/)
    })
})

describe('GET /dashboard/:id/edit', () => {
    it('redirects to /login when signed out', async () => {
        await request(server).get(`/dashboard/${portfolioId(1)}/edit`).expect(307).expect('Location', /\/login$/)
    })
})

describe('GET /portfolios', () => {
    it('returns 200 and the portfolios page', async () => {
        const res = await request(server).get('/portfolios').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Portfolios')
    })

    it('lists every portfolio without a filter', async () => {
        const res = await request(server).get('/portfolios').expect(200)
        for (const n of [1, 2, 3, 4, 5]) {
            assert.match(res.text, new RegExp(`href="/portfolios/${portfolioId(n)}"`))
        }
    })

    it('filters the portfolios by theme', async () => {
        const res = await request(server).get('/portfolios?theme=fashion').expect(200)
        assert.match(res.text, new RegExp(`href="/portfolios/${portfolioId(3)}"`))
        assert.doesNotMatch(res.text, new RegExp(`href="/portfolios/${portfolioId(1)}"`))
    })

    it('shows a filter link for each theme', async () => {
        const res = await request(server).get('/portfolios').expect(200)
        for (const theme of ['tech', 'design', 'photo', 'art', 'fashion']) {
            assert.match(res.text, new RegExp(`href="/portfolios\\?theme=${theme}"`))
        }
    })
})

describe('GET /portfolios/:id', () => {
    it('returns 200 and the page of this portfolio', async () => {
        const res = await request(server).get(`/portfolios/${portfolioId(1)}`).expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Mes projets ECE')
    })

    it('returns 404 for an unknown portfolio', async () => {
        await request(server).get(`/portfolios/${UNKNOWN_ID}`).expect(404)
    })

    it('returns 404 for a malformed id', async () => {
        await request(server).get('/portfolios/abc').expect(404)
    })
})

describe('GET /users', () => {
    it('returns 200 and the users page', async () => {
        const res = await request(server).get('/users').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Users')
    })
})

describe('GET /users/:id', () => {
    it('returns 200 and the page of this user', async () => {
        const res = await request(server).get(`/users/${ALEX_ID}`).expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Alex Martin')
    })

    it('returns 404 for an unknown user', async () => {
        await request(server).get(`/users/${UNKNOWN_ID}`).expect(404)
    })

    it('returns 404 for a malformed id', async () => {
        await request(server).get('/users/abc').expect(404)
    })
})

describe('GET an unknown route', () => {
    it('returns 404', async () => {
        await request(server).get('/unknown').expect(404)
    })

    it('shows the custom 404 page', async () => {
        const res = await request(server).get('/unknown').expect(404)
        assert.strictEqual(heading(res), 'Page not found')
    })

    it('sends the custom 404 page when a page calls notFound()', async () => {
        // rendered on demand (ISR), the 404 UI comes in the React payload, not as server HTML
        const res = await request(server).get(`/portfolios/${UNKNOWN_ID}`).expect(404)
        assert.match(res.text, /Page not found/)
    })

    it('returns 404 for the removed /themes pages (replaced by /portfolios?theme=)', async () => {
        await request(server).get('/themes').expect(404)
        await request(server).get('/themes/photo').expect(404)
    })
})

describe('GET malformed routes', () => {
    it('returns 404 for an extra segment', async () => {
        await request(server).get(`/users/${ALEX_ID}/extra`).expect(404)
    })

    it('returns 404 for the wrong case', async () => {
        await request(server).get('/Portfolios').expect(404)
    })
})

describe('GET /contact', () => {
    it('returns 200 and the contact page', async () => {
        const res = await request(server).get('/contact').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Contact')
    })

    it('shows the name, email and message fields', async () => {
        const res = await request(server).get('/contact').expect(200)
        assert.match(res.text, /name="name"/)
        assert.match(res.text, /type="email"/)
        assert.match(res.text, /<textarea[^>]*name="message"/)
    })
})

describe('GET /login', () => {
    it('shows the GitHub and Discord sign-in buttons', async () => {
        const res = await request(server).get('/login').expect(200)
        assert.strictEqual(heading(res), 'Sign in')
        assert.match(res.text, /Continue with GitHub/)
        assert.match(res.text, /Continue with Discord/)
    })

    it('shows an error after a failed sign-in', async () => {
        const res = await request(server).get('/login?error=oauth').expect(200)
        assert.match(res.text, /Sign-in failed or was cancelled/)
    })

    it('shows the email and password form', async () => {
        const res = await request(server).get('/login').expect(200)
        assert.match(res.text, /type="email"/)
        assert.match(res.text, /type="password"/)
    })
})

describe('GET /auth/callback', () => {
    it('sends back to /login with an error when there is no code', async () => {
        await request(server).get('/auth/callback').expect(307).expect('Location', /\/login\?error=oauth$/)
    })
})
