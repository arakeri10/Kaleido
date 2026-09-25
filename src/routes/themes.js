const express = require('express')
const Portfolio = require('../models/portfolio')

const router = express.Router()

// every themes route needs the ?theme= query
router.use((req, res, next) => {
    if (!req.query.theme) return res.status(400).json({ error: '"theme" query is required' })
    next()
})

router.get('/', (req, res) => {
    res.json(Portfolio.findByTheme(req.query.theme))
})

router.post('/', (req, res) => {
    const { theme } = req.query
    const portfolio = Portfolio.findById(req.body?.portfolioId)
    if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' })
    res.status(201).json(Portfolio.addTheme(portfolio, theme))
})

router.delete('/', (req, res) => {
    const { theme } = req.query
    const portfolio = Portfolio.findById(req.body?.portfolioId)
    if (!portfolio || !portfolio.themes.includes(theme)) {
        return res.status(404).json({ error: 'Portfolio or theme not found' })
    }
    res.json(Portfolio.removeTheme(portfolio, theme))
})

module.exports = router
