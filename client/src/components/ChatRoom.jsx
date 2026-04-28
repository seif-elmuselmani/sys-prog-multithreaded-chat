import { useState, useEffect, useRef } from 'react'

export default function ChatRoom({ username, socket }) {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const messagesEndRef = useRef(null)

  useEffect(() => {
    // Listen for online users updates
    socket.on('online_users', (users) => {
      setOnlineUsers(users)
    })

    // Listen for incoming chat messages (processed by the Worker Thread)
    socket.on('chat_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    return () => {
      socket.off('online_users')
      socket.off('chat_message')
    }
  }, [socket])

  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (message.trim()) {
      const msgData = {
        id: Date.now(),
        user: username,
        text: message.trim(),
      }
      // Send the message to the backend
      socket.emit('send_message', msgData)
      setMessage('')
    }
  }

  return (
    <div className="flex h-screen w-full bg-gray-900 overflow-hidden">
      {/* Sidebar for Online Users */}
      <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col hidden md:flex">
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Online Users ({onlineUsers.length})</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {onlineUsers.map((user, idx) => (
              <li key={idx} className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200">
                <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                <span className="truncate max-w-[150px]">{user} {user === username && <span className="text-xs text-gray-500">(You)</span>}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-900">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center shadow-sm z-10">
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent hover:scale-105 transition-transform duration-300 origin-left">
              Global Chat
            </h2>
            <p className="text-xs text-gray-400">Multi-threaded Backend Powered</p>
          </div>
          <div className="text-sm text-gray-300">
            Logged in as <span className="font-semibold text-white bg-gray-700 px-3 py-1 rounded-full">{username}</span>
          </div>
        </header>

        {/* Message History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-10 animate-pulse">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.isSystem) {
                return (
                  <div key={msg.id || msg.timestamp} className="flex justify-center my-2">
                    <span className="text-xs bg-gray-800 text-gray-400 px-3 py-1 rounded-full shadow-inner border border-gray-700">
                      {msg.text}
                    </span>
                  </div>
                )
              }

              const isMe = msg.user === username
              return (
                <div key={msg.id || msg.timestamp} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in`}>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs text-gray-400 font-medium">{msg.user}</span>
                    <span className="text-[10px] text-gray-600">
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString()}
                    </span>
                    {msg.processedByWorker && (
                      <span className="text-[10px] text-purple-400 font-semibold bg-purple-400/10 px-2 py-0.5 rounded-full" title="Processed by Multi-threading Backend">
                        ⚡ Worker {msg.threadId ? `[Thread #${msg.threadId}]` : ''}
                      </span>
                    )}
                  </div>
                  <div className={`px-4 py-2 rounded-2xl max-w-[75%] shadow-md hover:shadow-lg transition-shadow duration-200 ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-100 rounded-bl-none'}`}>
                    {msg.text}
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-4 bg-gray-800 border-t border-gray-700">
          <form onSubmit={handleSendMessage} className="flex items-center space-x-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-600 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-white placeholder-gray-500 shadow-inner"
            />
            <button
              type="submit"
              disabled={!message.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-3 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform rotate-90" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
