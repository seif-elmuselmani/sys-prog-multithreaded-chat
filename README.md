\# Multi-threaded System Chat Application



A high-performance, real-time chat application built as a practical project for the \*\*System Programming\*\* course. This project demonstrates core Operating System concepts within a modern web stack.



\## 🚀 System Programming Features

Unlike standard chat apps, this project is engineered to showcase low-level system concepts:

\- \*\*Multi-threading:\*\* Utilizing Node.js `worker\_threads` to offload message processing and broadcasting from the Main Event Loop, simulating a multi-threaded server environment.

\- \*\*System File I/O:\*\* Every message is persistently logged to the server's file system (`chat\_history.txt`) using asynchronous streams handled within worker threads.

\- \*\*OS Signal Handling:\*\* Implements graceful shutdown logic by listening for `SIGINT` (Ctrl+C), ensuring all threads and file streams are closed properly before exit.

\- \*\*Concurrency Tracking:\*\* Each message displays the specific `Thread ID` that processed it to visualize real-time thread distribution.



\## 🛠 Tech Stack

\- \*\*Backend:\*\* Node.js, Express, Socket.io, Worker Threads.

\- \*\*Frontend:\*\* React (Vite), Tailwind CSS.

\- \*\*Real-time Engine:\*\* Socket.io for bi-directional communication.



\## 📂 Project Structure

\- `/server`: Node.js backend with multi-threading logic.

\- `/client`: React frontend with a modern, responsive UI.



\## ⚙️ Installation \& Setup



\### Backend Setup

1\. Navigate to the server directory:

&#x20;  ```bash

&#x20;  cd server

Install dependencies:



Bash

npm install

Start the server:



Bash

npm start

Frontend Setup

Navigate to the client directory:



Bash

cd client

Install dependencies:



Bash

npm install

Start the development server:



Bash

npm run dev

📝 License

This project is for educational purposes as part of the Faculty of Computers and Information curriculum.

