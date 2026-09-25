const request = require('supertest')
const assert = require('assert')
const app = require('../src/app')
const { UNKNOWN_ID, newPortfolio } = require('./helpers/fixtures')

describe('GET /Portfolios', () => {
    it('returns 200 and an array of portfolios', async () => {
        const res = await request(app).get('/Portfolios').expect('Content-Type', /json/).expect(200)
        assert.ok(Array.isArray(res.body))
    })
})

describe('POST /Portfolios', () => {
    it('returns 201 and the created portfolio', async () => {
        const res = await request(app).post('/Portfolios').send(newPortfolio)
            .expect('Content-Type', /json/).expect(201)
        assert.ok(res.body.id)
        assert.ok(res.body.createdAt)
        assert.strictEqual(res.body.title, newPortfolio.title)
        assert.strictEqual(res.body.description, newPortfolio.description)
        assert.deepStrictEqual(res.body.themes, newPortfolio.themes)
        assert.strictEqual(res.body.userId, newPortfolio.userId)
    })

    it('adds the portfolio to GET /Portfolios', async () => {
        const created = await request(app).post('/Portfolios').send(newPortfolio).expect(201)
        const res = await request(app).get('/Portfolios').expect(200)
        assert.ok(res.body.some((p) => p.id === created.body.id))
    })

    it('returns 400 when "title" is missing', async () => {
        const { title, ...body } = newPortfolio
        await request(app).post('/Portfolios').send(body).expect(400)
    })

    it('returns 400 when "userId" is missing', async () => {
        const { userId, ...body } = newPortfolio
        await request(app).post('/Portfolios').send(body).expect(400)
    })

    it('returns 400 when "title" is empty', async () => {
        await request(app).post('/Portfolios').send({ ...newPortfolio, title: '' }).expect(400)
    })

    it('returns 400 when "themes" is not an array of strings', async () => {
        await request(app).post('/Portfolios').send({ ...newPortfolio, themes: 'dark' }).expect(400)
        await request(app).post('/Portfolios').send({ ...newPortfolio, themes: 5 }).expect(400)
        await request(app).post('/Portfolios').send({ ...newPortfolio, themes: [1, 2] }).expect(400)
    })
})

describe('/Portfolios/:id', () => {
    let portfolio

    beforeEach(async () => {
        const res = await request(app).post('/Portfolios').send(newPortfolio).expect(201)
        portfolio = res.body
    })

    it('GET returns 200 and the portfolio', async () => {
        const res = await request(app).get(`/Portfolios/${portfolio.id}`)
            .expect('Content-Type', /json/).expect(200)
        assert.deepStrictEqual(res.body, portfolio)
    })

    it('GET returns 404 for an unknown id', async () => {
        const res = await request(app).get(`/Portfolios/${UNKNOWN_ID}`).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio not found' })
    })

    it('PATCH returns 200 and the updated portfolio', async () => {
        const res = await request(app).patch(`/Portfolios/${portfolio.id}`).send({ title: 'New title' })
            .expect('Content-Type', /json/).expect(200)
        assert.strictEqual(res.body.id, portfolio.id)
        assert.strictEqual(res.body.title, 'New title')
        assert.strictEqual(res.body.description, portfolio.description)
    })

    it('PATCH persists the update', async () => {
        await request(app).patch(`/Portfolios/${portfolio.id}`).send({ title: 'New title' }).expect(200)
        const res = await request(app).get(`/Portfolios/${portfolio.id}`).expect(200)
        assert.strictEqual(res.body.title, 'New title')
    })

    it('PATCH returns 400 for invalid fields', async () => {
        await request(app).patch(`/Portfolios/${portfolio.id}`).send({ unknownField: 'x' }).expect(400)
    })

    it('PATCH returns 400 for invalid values', async () => {
        await request(app).patch(`/Portfolios/${portfolio.id}`).send({ title: '' }).expect(400)
        await request(app).patch(`/Portfolios/${portfolio.id}`).send({ themes: 'dark' }).expect(400)
    })

    it('PATCH returns 400 when trying to change "userId"', async () => {
        await request(app).patch(`/Portfolios/${portfolio.id}`).send({ userId: 'someone-else' }).expect(400)
    })

    it('PATCH returns 404 for an unknown id', async () => {
        const res = await request(app).patch(`/Portfolios/${UNKNOWN_ID}`).send({ title: 'New title' }).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio not found' })
    })

    it('DELETE returns 204 and removes the portfolio', async () => {
        await request(app).delete(`/Portfolios/${portfolio.id}`).expect(204)
        await request(app).get(`/Portfolios/${portfolio.id}`).expect(404)
    })

    it('DELETE returns 404 for an unknown id', async () => {
        const res = await request(app).delete(`/Portfolios/${UNKNOWN_ID}`).expect(404)
        assert.deepStrictEqual(res.body, { error: 'Portfolio not found' })
    })
})
