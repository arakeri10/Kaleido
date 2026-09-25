const express = require('express')
const crypto = require('crypto')
const db = require('../API/database')

const router = express.Router()

const UPDATABLE_FIELDS = ['username', 'email', 'name', 'password']

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${hash}`
}

// Never send the password back
const toPublic = ({ password, ...user }) => user

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

router.get('/', (req, res) => {
    res.json(db.users.map(toPublic))
})

router.post('/', (req, res) => {
    const { username, email, name, password } = req.body || {}

    if (!isNonEmptyString(username) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
        return res.status(400).json({
            error: 'username, email and password are required'
        })
    }

    if (db.users.some(user => user.username === username || user.email === email)) {
        return res.status(409).json({
            error: 'Username or email already used'
        })
    }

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
    const user = db.users.find(user => user.id === req.params.id)

    if (!user) {
        return res.status(404).json({ error: 'User not found' })
    }
    res.json(toPublic(user))
})

router.delete('/:id', (req, res) => {
    const index = db.users.findIndex(user => user.id === req.params.id)

    if (index === -1) {
        return res.status(404).json({ error: 'User not found' })
    }
    db.users.splice(index, 1)
    res.status(204).end()
})

router.patch('/:id', (req, res) => {
    const user = db.users.find(user => user.id === req.params.id)

    if (!user) {
        return res.status(404).json({ error: 'User not found' })
    }

    const updates = req.body || {}
    const fields = Object.keys(updates)
    const valid = fields.length > 0 && fields.every(field =>
        UPDATABLE_FIELDS.includes(field) && isNonEmptyString(updates[field])
    )

    if (!valid) {
        return res.status(400).json({ error: 'Invalid fields' })
    }

    for (const field of fields) {
        user[field] = field === 'password' ? hashPassword(updates.password) : updates[field]
    }

    res.json(toPublic(user))
})

module.exports = router
