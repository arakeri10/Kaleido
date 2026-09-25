const request = require('supertest')
const assert = require('assert')
const app = require('../src/index')
const { UNKNOWN_ID, newPortfolio } = require('./helpers/fixtures')

describe('/Portfolio/Themes?theme', () => {
    let portfolio

    beforeEach(async () => {
        const res = await request(app).post('/Portfolios').send(newPortfolio).expect(201)
        portfolio = res.body
    })

    it('POST returns 201 and the portfolio with the theme added', async () => {
        const res = await request(app).post('/Portfolio/Themes').query({ theme: 'dark' })
            .send({ portfolioId: portfolio.id })
            .expect('Content-Type', /json/).expect(201)
        assert.strictEqual(res.body.id, portfolio.id)
        assert.ok(res.body.themes.includes('dark'))
    })

    it('POST returns 404 for an unknown portfolio', async () => {
        const res = await request(app).post('/Portfolio/Themes').query({ theme: 'dark' })
            .send({ portfolioId: UNKNOWN_ID }).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio not found' })
    })

    it('GET returns 200 and the portfolios having the theme', async () => {
        await request(app).post('/Portfolio/Themes').query({ theme: 'dark' })
            .send({ portfolioId: portfolio.id }).expect(201)
        const res = await request(app).get('/Portfolio/Themes').query({ theme: 'dark' })
            .expect('Content-Type', /json/).expect(200)
        assert.ok(Array.isArray(res.body))
        assert.ok(res.body.some((p) => p.id === portfolio.id))
        assert.ok(res.body.every((p) => p.themes.includes('dark')))
    })

    it('GET returns 200 and [] when no portfolio has the theme', async () => {
        const res = await request(app).get('/Portfolio/Themes').query({ theme: 'no-such-theme' }).expect(200)
        assert.deepStrictEqual(res.body, [])
    })

    it('GET returns 400 when "theme" is missing', async () => {
        await request(app).get('/Portfolio/Themes').expect(400)
    })

    it('DELETE returns 200 and the portfolio with the theme removed', async () => {
        const res = await request(app).delete('/Portfolio/Themes').query({ theme: 'minimal' })
            .send({ portfolioId: portfolio.id })
            .expect('Content-Type', /json/).expect(200)
        assert.strictEqual(res.body.id, portfolio.id)
        assert.ok(!res.body.themes.includes('minimal'))
    })

    it('DELETE returns 404 when the portfolio does not have the theme', async () => {
        const res = await request(app).delete('/Portfolio/Themes').query({ theme: 'dark' })
            .send({ portfolioId: portfolio.id }).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio or theme not found' })
    })

    it('DELETE returns 404 for an unknown portfolio', async () => {
        const res = await request(app).delete('/Portfolio/Themes').query({ theme: 'minimal' })
            .send({ portfolioId: UNKNOWN_ID }).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio or theme not found' })
    })
})
