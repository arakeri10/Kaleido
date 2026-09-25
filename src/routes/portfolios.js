const express = require('express')
const Portfolio = require('../models/portfolio')

const router = express.Router()

// runs before every route with :id, loads the portfolio into req.portfolio
router.param('id', (req, res, next, id) => {
    req.portfolio = Portfolio.findById(id)
    if (!req.portfolio) return res.status(404).json({ error: 'Portfolio not found' })
    next()
})

router.get('/', (req, res) => {
    res.json(Portfolio.findAll())
})

router.post('/', (req, res) => {
    const body = req.body ?? {}
    const error = Portfolio.validate(body)
    if (error) return res.status(400).json({ error })
    res.status(201).json(Portfolio.create(body))
})

router.get('/:id', (req, res) => {
    res.json(req.portfolio)
})

router.patch('/:id', (req, res) => {
    const updates = req.body ?? {}
    const error = Portfolio.validate(updates, { partial: true })
    if (error) return res.status(400).json({ error })
    res.json(Portfolio.update(req.portfolio, updates))
})

router.delete('/:id', (req, res) => {
    Portfolio.remove(req.portfolio)
    res.sendStatus(204)
})

module.exports = router
