/**
 * ---------------------------------------------------------------
 * Endpoints I/O (Input = request, Output = response) -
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
const app = require('../src/app')
const db = require('../src/API/database')

const LIZ = {
  id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
  username: 'lizgringer',
  email: 'liz@example.com',
  name: 'Liz Gringer',
  password: '$2b$10$hashedpasswordliz'
}

const BOB = {
  id: '1f0c8a52-2c6b-4b8e-9a3a-6d2f1c7e9b10',
  username: 'bobmclaren',
  email: 'bob@example.com',
  name: 'Bob McLaren',
  password: '$2b$10$hashedpasswordbob'
}

const NEW_USER = {
  username: 'aurelie',
  email: 'aurelie@example.com',
  name: 'Aurelie Jolivet',
  password: 'S3cret!pass'
}

const withoutPassword = ({ password, ...user }) => user

const findStored = (id) => db.users.find(user => user.id === id)

const assertUserNotFound = (res) => {
  assert.strictEqual(res.status, 404)
  assert.deepStrictEqual(res.body, { error: 'User not found' })
}

const assertPasswordNotStoredInClear = (id, password) => {
  const stored = findStored(id)
  assert.ok(stored)
  assert.ok(!JSON.stringify(stored).includes(password))
}

describe('Users', () => {

  beforeEach(() => {
    // Copies, so that a PATCH in one test does not leak into the next
    db.users = [{ ...LIZ }, { ...BOB }]
  })

  describe('GET /Users', () => {

    it('returns 200 and the list of users without passwords', async () => {
      const res = await request(app).get('/Users')
      assert.strictEqual(res.status, 200)
      assert.deepStrictEqual(res.body, [withoutPassword(LIZ), withoutPassword(BOB)])
    })

  })

  describe('POST /Users', () => {

    const createUser = (body = NEW_USER) => request(app).post('/Users').send(body)

    it('returns 201 and the created user with a generated id, without password', async () => {
      const res = await createUser()
      assert.strictEqual(res.status, 201)
      assert.ok(res.body.id)
      assert.deepStrictEqual(res.body, { id: res.body.id, ...withoutPassword(NEW_USER) })
      assert.strictEqual(db.users.length, 3)
    })

    it('stores the password hashed', async () => {
      const res = await createUser()
      assertPasswordNotStoredInClear(res.body.id, NEW_USER.password)
    })

    it('generates a different id for each user', async () => {
      const res1 = await createUser()
      const res2 = await createUser({ ...NEW_USER, username: 'other', email: 'other@example.com' })
      assert.notStrictEqual(res1.body.id, res2.body.id)
    })

    for (const field of ['username', 'email', 'password']) {
      it(`returns 400 if "${field}" is missing`, async () => {
        const { [field]: _, ...body } = NEW_USER
        const res = await createUser(body)
        assert.strictEqual(res.status, 400)
        assert.strictEqual(db.users.length, 2)
      })
    }

    for (const field of ['username', 'email']) {
      it(`returns 409 if the ${field} is already used`, async () => {
        const res = await createUser({ ...NEW_USER, [field]: LIZ[field] })
        assert.strictEqual(res.status, 409)
        assert.strictEqual(db.users.length, 2)
      })
    }

  })

  describe('GET /Users/:id', () => {

    it('returns 200 and the user without password', async () => {
      const res = await request(app).get(`/Users/${LIZ.id}`)
      assert.strictEqual(res.status, 200)
      assert.deepStrictEqual(res.body, withoutPassword(LIZ))
    })

    it('returns 404 if the user does not exist', async () => {
      assertUserNotFound(await request(app).get('/Users/unknown-id'))
    })

  })

  describe('DELETE /Users/:id', () => {

    it('returns 204 and deletes the user', async () => {
      const res = await request(app).delete(`/Users/${LIZ.id}`)
      assert.strictEqual(res.status, 204)
      assert.deepStrictEqual(db.users, [BOB])
    })

    it('returns 404 if the user does not exist', async () => {
      assertUserNotFound(await request(app).delete('/Users/unknown-id'))
      assert.strictEqual(db.users.length, 2)
    })

  })

  describe('PATCH /Users/:id', () => {

    const updateUser = (id, body) => request(app).patch(`/Users/${id}`).send(body)

    it('returns 200 and updates only the given fields', async () => {
      const res = await updateUser(LIZ.id, { email: 'new@example.com' })
      assert.strictEqual(res.status, 200)
      assert.deepStrictEqual(res.body, { ...withoutPassword(LIZ), email: 'new@example.com' })
    })

    it('updates the password, stores it hashed and does not return it', async () => {
      const res = await updateUser(LIZ.id, { password: 'N3w!pass' })
      assert.strictEqual(res.status, 200)
      assert.strictEqual(res.body.password, undefined)
      assertPasswordNotStoredInClear(LIZ.id, 'N3w!pass')
      assert.notStrictEqual(findStored(LIZ.id).password, LIZ.password)
    })

    it('returns 400 if the body contains invalid fields', async () => {
      const res = await updateUser(LIZ.id, { role: 'admin' })
      assert.strictEqual(res.status, 400)
    })

    it('returns 404 if the user does not exist', async () => {
      assertUserNotFound(await updateUser('unknown-id', { email: 'new@example.com' }))
    })

  })

})
