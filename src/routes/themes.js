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
    if (!portfolio.themes.includes(theme)) portfolio.themes.push(theme)
    res.status(201).json(portfolio)
})

router.delete('/', (req, res) => {
    const { theme } = req.query
    const portfolio = Portfolio.findById(req.body?.portfolioId)
    if (!portfolio || !portfolio.themes.includes(theme)) {
        return res.status(404).json({ error: 'Portfolio or theme not found' })
    }
    portfolio.themes = portfolio.themes.filter((t) => t !== theme)
    res.json(portfolio)
})

module.exports = router
