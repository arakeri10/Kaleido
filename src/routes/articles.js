const express = require('express')
const db = require('../db/database')

const router = express.Router()

router.get('/:articleId', (req, res) => {
    const article = db.articles.find((a) => a.id === req.params.articleId)
    if (!article) return res.status(404).json({ error: 'Article not found' })
    res.json(article)
})

module.exports = router
