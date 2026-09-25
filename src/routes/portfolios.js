const express = require('express')
const Portfolio = require('../models/portfolio')

const router = express.Router()

const UPDATABLE_FIELDS = ['title', 'description', 'themes']

router.get('/', (req, res) => {
    res.json(Portfolio.findAll())
})

router.post('/', (req, res) => {
    const body = req.body ?? {}
    if (!body.title || !body.userId) {
        return res.status(400).json({ error: '"title" and "userId" are required' })
    }
    res.status(201).json(Portfolio.create(body))
})

router.get('/:id', (req, res) => {
    const portfolio = Portfolio.findById(req.params.id)
    if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' })
    res.json(portfolio)
})

router.patch('/:id', (req, res) => {
    const portfolio = Portfolio.findById(req.params.id)
    if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' })
    const updates = req.body ?? {}
    const fields = Object.keys(updates)
    if (fields.length === 0 || fields.some((f) => !UPDATABLE_FIELDS.includes(f))) {
        return res.status(400).json({ error: `only ${UPDATABLE_FIELDS.join(', ')} can be updated` })
    }
    Object.assign(portfolio, updates)
    res.json(portfolio)
})

router.delete('/:id', (req, res) => {
    if (!Portfolio.remove(req.params.id)) return res.status(404).json({ error: 'Portfolio not found' })
    res.sendStatus(204)
})

module.exports = router
