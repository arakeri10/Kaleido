const express = require('express')

const indexRouter = require('./routes/index')
const portfoliosRouter = require('./routes/portfolios')
const themesRouter = require('./routes/themes')

const app = express()

app.use(express.json())

app.use('/', indexRouter)
app.use('/Portfolios', portfoliosRouter)
app.use('/Portfolio/Themes', themesRouter)

module.exports = app
