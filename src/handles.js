module.exports = {
  serverHandle: function (req, res) {
    const route = new URL(req.url, `http://${req.headers.host}`)
    const path = route.pathname
    const params = route.searchParams

    if (path === '/') {
        res.writeHead(200, {'Content-Type': 'text/html'})

        res.write(`
            <h1>Welcome</h1>
            <p>Use /hello?name=YOUR_NAME to say hello.</p>

            <a href="/hello?name=Bob">Say hello to Bob</a><br>
            <a href="/hello?name=aurelie">Say hello to Aurelie</a>
        `)
    }
    else if (path === '/hello' && params.has('name')) {
        if (params.get('name') == "aurelie") {
            res.write('Aurelie is the best name')
        }
        else {
            res.write('Hello ' + params.get('name'))
        }
    } else {
        res.writeHead(404, {'Content-Type': 'text/plain'})
        res.write('404 - Not Found')
    }
    
    res.end()
    } 
}