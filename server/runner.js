const { spawn } = require('child_process');
console.log('Starting Backend Server...');
const serverProcess = spawn('node', ['index.js'], { stdio: 'inherit' });

setTimeout(() => {
    console.log('\nStarting Test Client...');
    const testProcess = spawn('node', ['test-client.js'], { stdio: 'inherit' });
    
    testProcess.on('close', (code) => {
        console.log(`Test client exited with code ${code}. Shutting down server...`);
        serverProcess.kill();
        process.exit(code);
    });
}, 2000);
