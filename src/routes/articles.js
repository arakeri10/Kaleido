const express = require('express')
const db = require('../API/database')

const router = express.Router()

router.get('/:articleId', (req, res) => {
    const articleId = req.params.articleId

    const article = db.articles.find(
        article => article.id === articleId
    )

    if(!article) {
        return res.status(400).json({
            error: 'Article not found'
        })
    }
  res.json(articles)
})

module.exports = router