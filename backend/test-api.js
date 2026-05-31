import http from 'http';
import app from './src/app.js';

const PORT = 5099; // Test port to avoid conflicting with actual server port

console.log('[Test] Booting Artisan Alley API on port 5099 to perform health checks...');

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`[Test] Server is successfully listening on http://localhost:${PORT}`);
  
  // Make a request to the health route
  const options = {
    hostname: 'localhost',
    port: PORT,
    path: '/',
    method: 'GET',
    timeout: 3000
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log(`[Test] Received Status Code: ${res.statusCode}`);
      console.log(`[Test] Received Response: ${data}`);
      
      try {
        const json = JSON.parse(data);
        if (json.status === 'success' && json.message.includes('online')) {
          console.log('\x1b[32m%s\x1b[0m', '✔ SUCCESS: Artisan Alley API booted, routes loaded, and responded correctly!');
          server.close(() => {
            console.log('[Test] Server closed. Test completed with 0 errors.');
            process.exit(0);
          });
        } else {
          console.log('\x1b[31m%s\x1b[0m', '✘ FAILURE: Response structure was invalid.');
          process.exit(1);
        }
      } catch (err) {
        console.error(`[Test Error] Failed to parse response JSON: ${err.message}`);
        process.exit(1);
      }
    });
  });

  req.on('error', (err) => {
    console.error(`\x1b[31m[Test Error] Request failed: ${err.message}\x1b[0m`);
    process.exit(1);
  });

  req.on('timeout', () => {
    console.error('\x1b[31m[Test Error] Request timed out!\x1b[0m');
    req.destroy();
    process.exit(1);
  });

  req.end();
});
