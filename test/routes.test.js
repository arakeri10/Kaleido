const http = require('http')
const assert = require('assert')
const next = require('next')
const request = require('supertest')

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
        for (const id of ['gaetane-1', 'raphael-1', 'aurelie-1']) {
            assert.match(res.text, new RegExp(`href="/portfolios/${id}"`))
        }
        assert.doesNotMatch(res.text, /href="\/portfolios\/raphael-2"/)
    })

    it('links to the portfolio themes', async () => {
        const res = await request(server).get('/').expect(200)
        assert.match(res.text, /href="\/themes\/photo"/)
    })
})

describe('GET /dashboard', () => {
    it('returns 200 and the dashboard page', async () => {
        const res = await request(server).get('/dashboard').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Dashboard')
    })
})

describe('GET /portfolios', () => {
    it('returns 200 and the portfolios page', async () => {
        const res = await request(server).get('/portfolios').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Portfolios')
    })
})

describe('GET /portfolios/:id', () => {
    it('returns 200 and the page of this portfolio', async () => {
        const res = await request(server).get('/portfolios/42').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Portfolio 42')
    })

    it('uses the id from the url', async () => {
        const res = await request(server).get('/portfolios/abc').expect(200)
        assert.strictEqual(heading(res), 'Portfolio abc')
    })
})

describe('GET /themes', () => {
    it('returns 200 and the themes page', async () => {
        const res = await request(server).get('/themes').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Themes')
    })
})

describe('GET /themes/:theme', () => {
    it('returns 200 and the page of this theme', async () => {
        const res = await request(server).get('/themes/photo').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'Thème photo')
    })

    it('uses the theme from the url', async () => {
        const res = await request(server).get('/themes/photos').expect(200)
        assert.strictEqual(heading(res), 'Thème photos')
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
        const res = await request(server).get('/users/7').expect('Content-Type', /html/).expect(200)
        assert.strictEqual(heading(res), 'User 7')
    })

    it('uses the id from the url', async () => {
        const res = await request(server).get('/users/abc').expect(200)
        assert.strictEqual(heading(res), 'User abc')
    })
})

describe('GET an unknown route', () => {
    it('returns 404', async () => {
        await request(server).get('/unknown').expect(404)
    })
})

describe('GET malformed routes', () => {
    it('returns 404 for an extra segment', async () => {
        await request(server).get('/themes/photos/extra').expect(404)
    })

    it('returns 404 for the wrong case', async () => {
        await request(server).get('/Portfolios').expect(404)
    })
})
