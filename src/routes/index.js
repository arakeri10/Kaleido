const express = require('express')
const router = express.Router()

router.get('/', function (req, res) {
    console.log(req.url);
    res.sendStatus(200)
    // GET
})

// GET /hello?name=John
router.get('/hello', function (req, res) {
    res.send("Hello " + req.query.name)
})

router.post('/', (req, res) => {
    console.log(req.body)
    res.sendStatus(200)
})

router.put('/', function (req, res) {
    console.log(req.body)
    res.sendStatus(200)
})

router.delete('/', (req, res) => {
    console.log(req.url)
    res.sendStatus(200)
})

module.exports = router
