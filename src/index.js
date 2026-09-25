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

app.post('/', (req, res) => {
    // POST
})

app.put('/', function (req, res) {
    // PUT
})
app.delete('/', (req, res) => {
    // DELETE
})