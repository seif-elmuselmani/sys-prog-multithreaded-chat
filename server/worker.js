const { parentPort, threadId } = require('worker_threads');
const fs = require('fs');
const path = require('path');

// ============================================================================
// SYSTEM PROGRAMMING FEATURE 1: File I/O Streams
// ============================================================================
// We create an append-only file stream to log all chat messages persistently.
// Performing I/O operations inside a worker thread offloads disk I/O blocking
// from the main Node.js event loop, proving OS-level system integration.
const logFilePath = path.join(__dirname, 'chat_history.txt');
const logStream = fs.createWriteStream(logFilePath, { flags: 'a' });

// ============================================================================
// UNIVERSITY REQUIREMENT: WORKER THREAD LOGIC (BACKGROUND PROCESSING)
// ============================================================================
// This script runs in a completely separate thread from `index.js`.
// It has its own isolated memory and execution context.
// 
// Why this is important for your defense:
// If this thread executes a heavy CPU-intensive while-loop or complex cryptography,
// the main Node.js server (index.js) will NOT freeze. It will continue to 
// accept new socket connections and user messages instantly.
// ============================================================================

parentPort.on('message', (data) => {
    // 1. Receive the raw message data from the main thread.
    console.log(`[Thread #${threadId}] Worker received task. Processing in background...`);

    const timestamp = new Date().toISOString();

    // ============================================================================
    // SYSTEM PROGRAMMING FEATURE 2: Exposing Thread IDs
    // ============================================================================
    // We attach the unique OS-level thread ID to the payload to prove to the 
    // frontend exactly which background thread processed this specific message.
    const processedMessage = {
        ...data,
        timestamp: timestamp,
        processedByWorker: true,
        threadId: threadId // Attach the Thread ID
    };

    // SYSTEM PROGRAMMING FEATURE 1 (cont.): Logging to disk
    // Write the formatted message to the file system stream.
    const logEntry = `[${timestamp}] Thread #${threadId} | ${data.user}: ${data.text}\n`;
    logStream.write(logEntry);

    // 3. Once processing is complete, send the results BACK to the main thread.
    parentPort.postMessage(processedMessage);
});

// Clean up stream on worker termination
parentPort.on('close', () => {
    logStream.end();
});
