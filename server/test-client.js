const { io } = require('socket.io-client');

console.log('QA Test: Connecting to local Socket.io server...');
const socket = io('http://localhost:3001');

socket.on('connect', () => {
    console.log(`✅ Connected successfully. Socket ID: ${socket.id}`);
    
    // Test 1: User Join
    console.log('Testing User Join Logic...');
    socket.emit('join_chat', 'QATester');
});

socket.on('online_users', (users) => {
    if (users.includes('QATester')) {
        console.log('✅ User join logic confirmed. "QATester" is online.');
        
        // Test 2: Message Sending and Multi-threading Worker processing
        console.log('Testing Message Processing via Worker Threads...');
        socket.emit('send_message', { user: 'QATester', text: 'Hello Multi-threading World!' });
    }
});

let systemMsgReceived = false;
let workerMsgReceived = false;

socket.on('chat_message', (msg) => {
    if (msg.isSystem && msg.text.includes('has joined')) {
        console.log('✅ System broadcast received: ' + msg.text);
        systemMsgReceived = true;
    }

    if (!msg.isSystem && msg.user === 'QATester') {
        if (msg.processedByWorker) {
            console.log('✅ Multi-threading verified! Message was processed by worker thread.');
            workerMsgReceived = true;
        } else {
            console.error('❌ FAIL: Message was not processed by the worker thread!');
            process.exit(1);
        }
    }

    if (systemMsgReceived && workerMsgReceived) {
        console.log('\n🚀 ALL TESTS PASSED! The backend is functioning perfectly.');
        socket.disconnect();
        process.exit(0);
    }
});

setTimeout(() => {
    console.error('❌ Test timed out!');
    process.exit(1);
}, 5000);
