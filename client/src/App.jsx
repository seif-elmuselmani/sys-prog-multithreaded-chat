import { useState } from 'react'
import { io } from 'socket.io-client'
import Login from './components/Login'
import ChatRoom from './components/ChatRoom'

// Connect to the Node.js backend
const socket = io('http://localhost:3001')

function App() {
  const [username, setUsername] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const handleLogin = (name) => {
    setUsername(name)
    setIsLoggedIn(true)
    // Emit join event to the server
    socket.emit('join_chat', name)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      {!isLoggedIn ? (
        <Login onLogin={handleLogin} />
      ) : (
        <ChatRoom username={username} socket={socket} />
      )}
    </div>
  )
}

export default App
