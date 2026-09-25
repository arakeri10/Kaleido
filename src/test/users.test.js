/**
 * ---------------------------------------------------------------
 * Endpoints I/O (Input = request, Output = response)
 * ---------------------------------------------------------------
 *
 * Portfolio object:
 * {
 *   "id": "6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b",
 *   "title": "My portfolio",
 *   "description": "Description of the portfolio.",
 *   "themes": ["dark", "minimal"],
 *   "userId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
 *   "createdAt": "04/10/2022"
 * }
 *
 * User object:
 * {
 *   "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
 *   "username": "lizgringer",
 *   "email": "liz@example.com",
 *   "name": "Liz Gringer"
 * }
 * ("password" is only sent in requests; it is stored hashed
 *  and never returned in any response)
 *
 * ---------------------------------------------------------------
 * GET /
 *   Input : none
 *   Output: 200 OK
 *
 * ---------------------------------------------------------------
 * GET /Portfolios
 *   Input : none
 *   Output: 200 OK
 *           [ { Portfolio }, { Portfolio }, ... ]
 *
 * POST /Portfolios
 *   Input : body (JSON)
 *           { "title": "My portfolio", "description": "...", "themes": ["dark"], "userId": "9b1deb4d-..." }
 *   Output: 201 Created
 *           { Portfolio }                         (with generated "id" and "createdAt")
 *           400 Bad Request                       (missing "title" or "userId")
 *
 * ---------------------------------------------------------------
 * GET /Portfolios/:id
 *   Input : params  id = "6ec0bd7f-..."
 *   Output: 200 OK            { Portfolio }
 *           404 Not Found     { "error": "Portfolio not found" }
 *
 * DELETE /Portfolios/:id
 *   Input : params  id = "6ec0bd7f-..."
 *   Output: 204 No Content
 *           404 Not Found     { "error": "Portfolio not found" }
 *
 * PATCH /Portfolios/:id
 *   Input : params  id = "6ec0bd7f-..."
 *           body (JSON, only the fields to update)
 *           { "title": "New title" }
 *   Output: 200 OK            { Portfolio }       (updated)
 *           400 Bad Request   (invalid fields)
 *           404 Not Found     { "error": "Portfolio not found" }
 *
 * ---------------------------------------------------------------
 * GET /Portfolio/Themes?theme=dark
 *   Input : query  theme = "dark"
 *   Output: 200 OK            [ { Portfolio }, ... ]   (portfolios having this theme, [] if none)
 *           400 Bad Request   (missing "theme" query)
 *
 * POST /Portfolio/Themes?theme=dark
 *   Input : query  theme = "dark"
 *           body (JSON)  { "portfolioId": "6ec0bd7f-..." }
 *   Output: 201 Created       { Portfolio }       (with "dark" added to "themes")
 *           404 Not Found     { "error": "Portfolio not found" }
 *
 * DELETE /Portfolio/Themes?theme=dark
 *   Input : query  theme = "dark"
 *           body (JSON)  { "portfolioId": "6ec0bd7f-..." }
 *   Output: 200 OK            { Portfolio }       (with "dark" removed from "themes")
 *           404 Not Found     { "error": "Portfolio or theme not found" }
 *
 * ---------------------------------------------------------------
 * GET /Users
 *   Input : none
 *   Output: 200 OK
 *           [ { User }, { User }, ... ]
 *
 * POST /Users
 *   Input : body (JSON)
 *           { "username": "lizgringer", "email": "liz@example.com", "name": "Liz Gringer", "password": "S3cret!pass" }
 *   Output: 201 Created       { User }            (with generated "id", without "password")
 *           400 Bad Request   (missing "username", "email" or "password")
 *           409 Conflict      (username or email already used)
 *
 * ---------------------------------------------------------------
 * GET /Users/:id
 *   Input : params  id = "9b1deb4d-..."
 *   Output: 200 OK            { User }
 *           404 Not Found     { "error": "User not found" }
 *
 * DELETE /Users/:id
 *   Input : params  id = "9b1deb4d-..."
 *   Output: 204 No Content
 *           404 Not Found     { "error": "User not found" }
 *
 * PATCH /Users/:id
 *   Input : params  id = "9b1deb4d-..."
 *           body (JSON, only the fields to update)
 *           { "email": "new@example.com" }
 *           or { "password": "N3w!pass" }
 *   Output: 200 OK            { User }            (updated, without "password")
 *           400 Bad Request   (invalid fields)
 *           404 Not Found     { "error": "User not found" }
 **/

const assert = require('assert')
const request = require('supertest')
const app = require('../app')
const db = require('../API/database')

const LIZ_ID = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'
const BOB_ID = '1f0c8a52-2c6b-4b8e-9a3a-6d2f1c7e9b10'

describe('Users', () => {

  beforeEach(() => {
    db.users = [
      {
        id: LIZ_ID,
        username: 'lizgringer',
        email: 'liz@example.com',
        name: 'Liz Gringer',
        password: '$2b$10$hashedpasswordliz'
      },
      {
        id: BOB_ID,
        username: 'bobmclaren',
        email: 'bob@example.com',
        name: 'Bob McLaren',
        password: '$2b$10$hashedpasswordbob'
      }
    ]
  })

  describe('GET /Users', () => {

    it('returns 200 and the list of users', async () => {
      const res = await request(app).get('/Users')
      assert.strictEqual(res.status, 200)
      assert.ok(Array.isArray(res.body))
      assert.strictEqual(res.body.length, 2)
    })

    it('never returns the password', async () => {
      const res = await request(app).get('/Users')
      res.body.forEach(user => assert.strictEqual(user.password, undefined))
    })

  })

  describe('POST /Users', () => {

    const newUser = {
      username: 'aurelie',
      email: 'aurelie@example.com',
      name: 'Aurelie Jolivet',
      password: 'S3cret!pass'
    }

    it('returns 201 and the created user with a generated id', async () => {
      const res = await request(app).post('/Users').send(newUser)
      assert.strictEqual(res.status, 201)
      assert.ok(res.body.id)
      assert.strictEqual(res.body.username, 'aurelie')
      assert.strictEqual(res.body.email, 'aurelie@example.com')
      assert.strictEqual(res.body.name, 'Aurelie Jolivet')
      assert.strictEqual(db.users.length, 3)
    })

    it('does not return the password', async () => {
      const res = await request(app).post('/Users').send(newUser)
      assert.strictEqual(res.body.password, undefined)
    })

    it('stores the password hashed', async () => {
      const res = await request(app).post('/Users').send(newUser)
      const stored = db.users.find(user => user.id === res.body.id)
      assert.ok(stored)
      assert.ok(!JSON.stringify(stored).includes('S3cret!pass'))
    })

    it('generates a different id for each user', async () => {
      const res1 = await request(app).post('/Users').send(newUser)
      const res2 = await request(app).post('/Users')
        .send({ ...newUser, username: 'other', email: 'other@example.com' })
      assert.notStrictEqual(res1.body.id, res2.body.id)
    })

    for (const field of ['username', 'email', 'password']) {
      it(`returns 400 if "${field}" is missing`, async () => {
        const body = { ...newUser }
        delete body[field]
        const res = await request(app).post('/Users').send(body)
        assert.strictEqual(res.status, 400)
        assert.strictEqual(db.users.length, 2)
      })
    }

    it('returns 409 if the username is already used', async () => {
      const res = await request(app).post('/Users')
        .send({ ...newUser, username: 'lizgringer' })
      assert.strictEqual(res.status, 409)
      assert.strictEqual(db.users.length, 2)
    })

    it('returns 409 if the email is already used', async () => {
      const res = await request(app).post('/Users')
        .send({ ...newUser, email: 'liz@example.com' })
      assert.strictEqual(res.status, 409)
      assert.strictEqual(db.users.length, 2)
    })

  })

  describe('GET /Users/:id', () => {

    it('returns 200 and the user', async () => {
      const res = await request(app).get(`/Users/${LIZ_ID}`)
      assert.strictEqual(res.status, 200)
      assert.strictEqual(res.body.id, LIZ_ID)
      assert.strictEqual(res.body.username, 'lizgringer')
      assert.strictEqual(res.body.email, 'liz@example.com')
      assert.strictEqual(res.body.name, 'Liz Gringer')
      assert.strictEqual(res.body.password, undefined)
    })

    it('returns 404 if the user does not exist', async () => {
      const res = await request(app).get('/Users/unknown-id')
      assert.strictEqual(res.status, 404)
      assert.deepStrictEqual(res.body, { error: 'User not found' })
    })

  })

  describe('DELETE /Users/:id', () => {

    it('returns 204 and deletes the user', async () => {
      const res = await request(app).delete(`/Users/${LIZ_ID}`)
      assert.strictEqual(res.status, 204)
      assert.strictEqual(db.users.length, 1)
      assert.ok(!db.users.some(user => user.id === LIZ_ID))
    })

    it('returns 404 if the user does not exist', async () => {
      const res = await request(app).delete('/Users/unknown-id')
      assert.strictEqual(res.status, 404)
      assert.deepStrictEqual(res.body, { error: 'User not found' })
      assert.strictEqual(db.users.length, 2)
    })

  })

  describe('PATCH /Users/:id', () => {

    it('returns 200 and updates only the given fields', async () => {
      const res = await request(app).patch(`/Users/${LIZ_ID}`)
        .send({ email: 'new@example.com' })
      assert.strictEqual(res.status, 200)
      assert.strictEqual(res.body.id, LIZ_ID)
      assert.strictEqual(res.body.email, 'new@example.com')
      assert.strictEqual(res.body.username, 'lizgringer')
      assert.strictEqual(res.body.name, 'Liz Gringer')
      assert.strictEqual(res.body.password, undefined)
    })

    it('updates the password, stores it hashed and does not return it', async () => {
      const res = await request(app).patch(`/Users/${LIZ_ID}`)
        .send({ password: 'N3w!pass' })
      assert.strictEqual(res.status, 200)
      assert.strictEqual(res.body.password, undefined)
      const stored = db.users.find(user => user.id === LIZ_ID)
      assert.ok(!JSON.stringify(stored).includes('N3w!pass'))
      assert.notStrictEqual(stored.password, '$2b$10$hashedpasswordliz')
    })

    it('returns 400 if the body contains invalid fields', async () => {
      const res = await request(app).patch(`/Users/${LIZ_ID}`)
        .send({ role: 'admin' })
      assert.strictEqual(res.status, 400)
    })

    it('returns 404 if the user does not exist', async () => {
      const res = await request(app).patch('/Users/unknown-id')
        .send({ email: 'new@example.com' })
      assert.strictEqual(res.status, 404)
      assert.deepStrictEqual(res.body, { error: 'User not found' })
    })

  })

})
