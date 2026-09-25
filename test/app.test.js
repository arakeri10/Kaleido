/**
 * / GET
 * /Portfolios GET POST
 * GET All portfolios or POST a new portfolio
 * /Portfolios/:id GET DELETE PATCH
 * Get / DELETE / PATCH one portfolio by id
 * /Portfolio/:Themes?theme GET POST DELETE
 * Get portfolio by theme or POST / DELETE a theme
 * /Users GET POST
 * GET all users or POST a new user
 * /Users/:id GET DELETE PATCH
 * Get / DELETE / PATCH one user by id
 **/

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


const request = require('supertest')
const app = require('../src/index')

describe('GET /', () => {
    it('returns 200', async () => {
        await request(app).get('/').expect(200)
    })
})
