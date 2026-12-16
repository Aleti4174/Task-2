
const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {

    if (req.url === '/') {

        fs.readFile('message.txt', 'utf8', (err, data) => {

            const messages = err ? [] : data.split('\n').filter(Boolean);

            const messageList = messages.map(msg =>
                `<p>${msg.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`
            ).join('');

            res.writeHead(200, { 'Content-Type': 'text/html' });

            res.end(`
                <html>
                <body>
                    <h2>Messages</h2>

                    ${messageList}

                    <h2>Send Message</h2>

                    <form action="/submit" method="POST">
                        <input type="text" name="message" placeholder="Enter message" required>
                        <button type="submit">Submit</button>
                    </form>

                </body>
                </html>
            `);
        });

    }

    else if (req.url === '/submit' && req.method === 'POST') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            const message = new URLSearchParams(body).get('message') || '';

            fs.readFile('message.txt', 'utf8', (err, data) => {

                const oldMessages = err ? '' : data;

                const newMessages = message + '\n' + oldMessages;

                fs.writeFile('message.txt', newMessages, err => {

                    if (err) {
                        res.writeHead(500);
                        return res.end('Error saving message');
                    }

                    res.writeHead(302, { 'Location': '/' });
                    res.end();

                });
            });
        });
    }

    else {
        res.writeHead(404);
        res.end('Page Not Found');
    }

});

server.listen(3000, () => {
    console.log('Server running on port 3000');
});
