const { spawn } = require('child_process');
const http = require('http');

const server = spawn('node', ['server.js']);

server.stdout.on('data', data => console.log(`SERVER: ${data}`));
server.stderr.on('data', data => console.error(`SERVER ERR: ${data}`));

async function fetch(url, options = {}) {
    return new Promise((resolve, reject) => {
        const req = http.request(url, options, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                let parsed = data;
                try { parsed = JSON.parse(data); } catch (e) {}
                resolve({ status: res.statusCode, data: parsed });
            });
        });
        req.on('error', reject);
        if (options.body) req.write(options.body);
        req.end();
    });
}

// wait 10s then run tests
setTimeout(async () => {
    console.log('\n### Running Tests ###\n');
    try {
        // Test 1
        console.log('--- Test 1: Health check ---');
        const t1 = await fetch('http://localhost:5000/api/v1/health');
        console.log(t1);

        // Test 2
        console.log('\n--- Test 2: Valid analysis — off-by-one bug ---');
        const t2 = await fetch('http://localhost:5000/api/v1/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: "javascript",
                code: "function search(arr, target) { for (let i = 0; i <= arr.length; i++) { if (arr[i] === target) return i; } return -1; }",
                sessionId: "test-session-001",
                platform: "leetcode"
            })
        });
        console.log(JSON.stringify(t2.data, null, 2));

        // Test 3
        console.log('\n--- Test 3: Valid analysis — infinite loop bug ---');
        const t3 = await fetch('http://localhost:5000/api/v1/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: "python",
                code: "def countdown(n):\n    while n != 0:\n        print(n)\n        n -= 2",
                sessionId: "test-session-001",
                platform: "hackerrank"
            })
        });
        console.log(JSON.stringify(t3.data, null, 2));

        // Test 4
        console.log('\n--- Test 4: Get history ---');
        const t4 = await fetch('http://localhost:5000/api/v1/history?sessionId=test-session-001');
        console.log(JSON.stringify(t4.data, null, 2));

        // Test 5
        console.log('\n--- Test 5: Get learning gap insights ---');
        const t5 = await fetch('http://localhost:5000/api/v1/insights?sessionId=test-session-001');
        console.log(JSON.stringify(t5.data, null, 2));

        // Test 6
        console.log('\n--- Test 6: Validation error test — missing code field ---');
        const t6 = await fetch('http://localhost:5000/api/v1/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language: "javascript" })
        });
        console.log(t6.status, t6.data);

        // Test 7
        console.log('\n--- Test 7: Clear session ---');
        const t7 = await fetch('http://localhost:5000/api/v1/session', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: "test-session-001" })
        });
        console.log(t7.data);

    } catch(e) {
        console.error(e);
    } finally {
        server.kill();
        process.exit(0);
    }
}, 10000);
