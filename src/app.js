const express = require('express')
const articlesRouter = require('./routes/articles')
const usersRouter = require('./routes/users')

const app = express()

app.use(express.json())

app.use('/articles', articlesRouter)
app.use('/Users', usersRouter)

const PORT = 3000

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

module.exports = app
