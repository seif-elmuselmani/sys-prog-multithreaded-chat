const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Worker } = require('worker_threads');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// ============================================================================
// UNIVERSITY REQUIREMENT: MULTI-THREADING IMPLEMENTATION VIA WORKER THREADS
// ============================================================================
// In a standard Node.js application, all code runs on a single event loop (main thread).
// If a user sends a message that requires heavy processing (e.g., encryption, 
// complex spam filtering, or formatting), it would block the main thread.
// Blocking the main thread means the server cannot accept new Socket.io connections
// or handle other users' requests until the processing is finished.
//
// To solve this and fulfill the multi-threading requirement:
// 1. We spawn a separate Worker Thread (`worker.js`) using the `worker_threads` module.
// 2. The main thread's ONLY responsibility is network I/O (receiving connections and emitting data).
// 3. When a message is received, the main thread immediately delegates the processing
//    to the worker thread via `worker.postMessage()`.
// 4. The worker runs in a completely separate V8 isolate (its own memory and thread).
// 5. Once the worker finishes, it sends the processed data back to the main thread,
//    which then broadcasts it to all clients.
// ============================================================================
const workerPath = path.resolve(__dirname, 'worker.js');
const worker = new Worker(workerPath);

// Listen for messages processed by the Worker Thread.
worker.on('message', (processedData) => {
    // The main thread receives the processed result from the background thread.
    // Now that the heavy lifting is done, we broadcast to all connected clients.
    io.emit('chat_message', processedData);
});

worker.on('error', (err) => {
    console.error('Worker Thread Error:', err);
});

worker.on('exit', (code) => {
    if (code !== 0) console.error(`Worker stopped with exit code ${code}`);
});

const connectedUsers = new Map(); // Store socket.id -> username

// Handle incoming client connections
io.on('connection', (socket) => {
    console.log(`New client connected: ${socket.id}`);

    socket.on('join_chat', (username) => {
        if (!username || username.trim() === '') return;
        connectedUsers.set(socket.id, username);
        // Broadcast updated online users list
        io.emit('online_users', Array.from(connectedUsers.values()));
        console.log(`${username} joined the chat. Online: ${connectedUsers.size}`);
        
        // Broadcast a system message that the user joined
        io.emit('chat_message', {
            id: Date.now() + Math.random(),
            user: 'System',
            text: `${username} has joined the chat.`,
            timestamp: new Date().toISOString(),
            isSystem: true
        });
    });

    // When a message is received from a client...
    socket.on('send_message', (data) => {
        // ...we DO NOT process it here on the main thread!
        // We pass it to the background thread to keep our server responsive.
        worker.postMessage(data);
    });

    socket.on('disconnect', () => {
        const username = connectedUsers.get(socket.id);
        if (username) {
            connectedUsers.delete(socket.id);
            // Broadcast updated list when someone leaves
            io.emit('online_users', Array.from(connectedUsers.values()));
            
            // Broadcast a system message that the user left
            io.emit('chat_message', {
                id: Date.now() + Math.random(),
                user: 'System',
                text: `${username} has left the chat.`,
                timestamp: new Date().toISOString(),
                isSystem: true
            });
        }
        console.log(`Client disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 3001;
const serverInstance = server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Multi-threading active: Main thread is ready, Worker thread spawned.`);
});

// ============================================================================
// SYSTEM PROGRAMMING FEATURE 3: OS Signal Handling & Graceful Shutdown
// ============================================================================
// When the operating system sends an interrupt signal (like Ctrl+C / SIGINT),
// we must catch it and perform a graceful shutdown. This prevents data corruption
// by allowing I/O streams to flush/close and threads to terminate cleanly.
process.on('SIGINT', async () => {
    console.log('\n[OS SIGNAL] SIGINT received. Initiating graceful shutdown...');
    
    // 1. Stop accepting new socket connections
    io.close(() => {
        console.log('Socket.io server closed.');
    });

    // 2. Close the HTTP server
    serverInstance.close(() => {
        console.log('HTTP server closed.');
    });

    // 3. Gracefully terminate the worker thread (which also closes its File Streams)
    if (worker) {
        console.log('Terminating background worker thread...');
        await worker.terminate();
        console.log('Worker thread terminated cleanly.');
    }

    // 4. Exit the process back to the OS
    console.log('Graceful shutdown complete. Exiting process.');
    process.exit(0);
});
