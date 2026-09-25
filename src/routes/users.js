const express = require('express')
const User = require('../models/user')

const router = express.Router()

// runs before every route with :id, loads the user into req.user
router.param('id', (req, res, next, id) => {
    req.user = User.findById(id)
    if (!req.user) return res.status(404).json({ error: 'User not found' })
    next()
})

router.get('/', (req, res) => {
    res.json(User.findAll().map(User.toPublic))
})

router.post('/', (req, res) => {
    const body = req.body ?? {}
    const error = User.validate(body)
    if (error) return res.status(400).json({ error })
    if (User.isAlreadyUsed(body)) return res.status(409).json({ error: 'Username or email already used' })
    res.status(201).json(User.toPublic(User.create(body)))
})

router.get('/:id', (req, res) => {
    res.json(User.toPublic(req.user))
})

router.patch('/:id', (req, res) => {
    const updates = req.body ?? {}
    const error = User.validate(updates, { partial: true })
    if (error) return res.status(400).json({ error })
    res.json(User.toPublic(User.update(req.user, updates)))
})

router.delete('/:id', (req, res) => {
    User.remove(req.user)
    res.sendStatus(204)
})

module.exports = router
