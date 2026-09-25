const express = require('express')
const crypto = require('crypto')
const db = require('../API/database')

const router = express.Router()

const REQUIRED_FIELDS = ['username', 'email', 'password']
const UPDATABLE_FIELDS = ['username', 'email', 'name', 'password']

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${hash}`
}

// Never send the password back
const toPublic = ({ password, ...user }) => user

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

const isValidCreation = (body) =>
    REQUIRED_FIELDS.every(field => isNonEmptyString(body[field]))

const isValidUpdate = (body) => {
    const fields = Object.keys(body)
    return fields.length > 0 && fields.every(field =>
        UPDATABLE_FIELDS.includes(field) && isNonEmptyString(body[field])
    )
}

const isAlreadyUsed = ({ username, email }) =>
    db.users.some(user => user.username === username || user.email === email)

// Loads the user for every /:id route, or answers 404 -
router.param('id', (req, res, next, id) => {
    req.user = db.users.find(user => user.id === id)

    if (!req.user) {
        return res.status(404).json({ error: 'User not found' })
    }
    next()
})

router.get('/', (req, res) => {
    res.json(db.users.map(toPublic))
})

router.post('/', (req, res) => {
    const body = req.body || {}

    if (!isValidCreation(body)) {
        return res.status(400).json({ error: 'username, email and password are required' })
    }
    if (isAlreadyUsed(body)) {
        return res.status(409).json({ error: 'Username or email already used' })
    }

    const { username, email, name, password } = body
    const user = {
        id: crypto.randomUUID(),
        username,
        email,
        name,
        password: hashPassword(password)
    }
    db.users.push(user)

    res.status(201).json(toPublic(user))
})

router.get('/:id', (req, res) => {
    res.json(toPublic(req.user))
})

router.delete('/:id', (req, res) => {
    db.users.splice(db.users.indexOf(req.user), 1)
    res.status(204).end()
})

router.patch('/:id', (req, res) => {
    const updates = req.body || {}

    if (!isValidUpdate(updates)) {
        return res.status(400).json({ error: 'Invalid fields' })
    }

    const { password, ...fields } = updates
    Object.assign(req.user, fields)
    if (password) {
        req.user.password = hashPassword(password)
    }

    res.json(toPublic(req.user))
})

module.exports = router
