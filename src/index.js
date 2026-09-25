const handles = require('./handles')

const express = require('express')
const app = express()

app.set('port', 8080)

app.listen(
    app.get('port'),
    () => console.log(`server listening on ${app.get('port')} at http://localhost:${app.get('port')}`),
)

app.get('/', function (req, res) {
    console.log(req.url);
    res.sendStatus(200)
    // GET
})

// GET /hello?name=John
app.get('/hello', function (req, res) {
    res.send("Hello " + req.query.name)
})

app.post('/', (req, res) => {
    console.log(req.body)
    res.sendStatus(200)
})

app.put('/', function (req, res) {
    console.log(req.body)
    res.sendStatus(200)
})
app.delete('/', (req, res) => {
    console.log(req.url)
    res.sendStatus(200)
})