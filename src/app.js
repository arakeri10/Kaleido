const express = require('express')

const indexRouter = require('./routes/index')
const articlesRouter = require('./routes/articles')
const portfoliosRouter = require('./routes/portfolios')
const themesRouter = require('./routes/themes')
const usersRouter = require('./routes/users')

const app = express()

app.use(express.json())

app.use('/', indexRouter)
app.use('/articles', articlesRouter)
app.use('/Portfolios', portfoliosRouter)
app.use('/Portfolio/Themes', themesRouter)
app.use('/Users', usersRouter)

module.exports = app
