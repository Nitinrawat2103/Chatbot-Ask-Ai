import { useEffect, useState } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import './App.css'

const API_BASE = 'http://localhost:8000'

function App() {
  const [question, setQuestion] = useState('')
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [messages, setMessages] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Load saved chats when the app mounts
  useEffect(() => {
    const loadChats = async () => {
      try {
        const res = await axios.get(`${API_BASE}/chats`)
        if (res.data._status && Array.isArray(res.data.chats)) {
          setChats(res.data.chats)
          if (res.data.chats.length > 0) {
            setActiveChatId(res.data.chats[0]._id)
            setMessages(res.data.chats[0].messages || [])
          }
        }
      } catch (err) {
        console.log('Failed to load chats:', err.message)
      }
    }

    loadChats()
  }, [])

  const handleSelectChat = (chat) => {
    setActiveChatId(chat._id)
    setMessages(chat.messages || [])
    setErrorMsg('')
  }

  const handleNewChat = () => {
    setActiveChatId(null)
    setMessages([])
    setQuestion('')
    setErrorMsg('')
  }

  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation()
    try {
      const res = await axios.delete(`${API_BASE}/chats/${chatId}`)
      if (res.data._status) {
        const updated = res.data.chats || []
        setChats(updated)

        if (activeChatId === chatId) {
          if (updated.length > 0) {
            setActiveChatId(updated[0]._id)
            setMessages(updated[0].messages || [])
          } else {
            handleNewChat()
          }
        }
      }
    } catch (err) {
      setErrorMsg('Could not delete chat.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!question.trim() || loading) return

    const promptText = question.trim()
    setLoading(true)
    setErrorMsg('')
    setQuestion('')

    setMessages((prev) => [
      ...prev,
      { _id: `temp-${Date.now()}`, role: 'user', content: promptText }
    ])

    try {
      const res = await axios.post(`${API_BASE}/ask`, {
        question: promptText,
        chatId: activeChatId
      })

      if (res.data._status && res.data.chat) {
        setActiveChatId(res.data.chat._id)
        setMessages(res.data.chat.messages || [])
        setChats(res.data.chats || [])
      } else {
        setErrorMsg(res.data._message || 'No response received.')
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?._message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0b18] text-white px-4 py-8">
      <div className="max-w-[1320px] mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Ask <span className="text-purple-400">AI</span>
          </h1>
          <p className="text-gray-400 mt-3">
            Ask anything. Jump back into saved chats anytime.
          </p>
        </div>

        {/* Main Layout: Collapsible Sidebar + Workspace */}
        <div
          className={`grid grid-cols-1 gap-6 transition-all ${
            sidebarOpen
              ? 'lg:grid-cols-[270px_1fr]'
              : 'lg:grid-cols-[64px_1fr]'
          }`}
        >
    
          {/* Collapsible Sidebar */}
          <aside className="glass-card p-4 rounded-2xl flex flex-col max-h-[540px]">
            <div className="flex items-center justify-between gap-2 mb-4">
              {sidebarOpen && (
                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-300">
                  Chats
                </h2>
              )}
              <button
                type="button"
                onClick={() => setSidebarOpen((prev) => !prev)}
                title={sidebarOpen ? 'Minimize sidebar' : 'Expand sidebar'}
                className="ml-auto text-xs bg-white/5 hover:bg-white/10 text-gray-200 px-2.5 py-1.5 rounded-lg transition"
              >
                {sidebarOpen ? '◀' : '▶'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              title="New Chat"
              className="w-full mb-4 py-2 px-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 text-sm font-medium flex items-center justify-center gap-2 transition"
            >
              <span>+</span>
              {sidebarOpen && <span>New Chat</span>}
            </button>

            {sidebarOpen ? (
              <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                {chats.length === 0 ? (
                  <p className="text-xs text-gray-500 text-center mt-6">
                    No saved chats yet.
                  </p>
                ) : (
                  chats.map((chat) => {
                    const isActive = chat._id === activeChatId
                    return (
                      <div
                        key={chat._id}
                        onClick={() => handleSelectChat(chat)}
                        className={`flex items-center justify-between gap-2 p-3 rounded-xl cursor-pointer text-sm transition ${
                          isActive
                            ? 'bg-purple-500/20 border border-purple-400/40 text-white'
                            : 'bg-[#17172a]/70 hover:bg-[#17172a] text-gray-300 border border-transparent'
                        }`}
                      >
                        <span className="truncate">{chat.title}</span>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteChat(e, chat._id)}
                          title="Delete chat"
                          className="text-xs text-gray-500 hover:text-red-400 px-1"
                        >
                          ✕
                        </button>
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center gap-2 overflow-y-auto">
                {chats.map((chat, idx) => {
                  const isActive = chat._id === activeChatId
                  return (
                    <button
                      key={chat._id}
                      type="button"
                      onClick={() => handleSelectChat(chat)}
                      title={chat.title}
                      className={`w-9 h-9 rounded-xl text-xs font-semibold flex items-center justify-center transition ${
                        isActive
                          ? 'bg-purple-500/30 border border-purple-400/50 text-white'
                          : 'bg-[#17172a] text-gray-400 hover:text-white'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>
            )}
          </aside>

          {/* Right Workspace: Input + Response */}
          <div className="grid grid-cols-1 md:grid-cols-[35%_auto] gap-6">

            {/* Input Section */}
            <form
              onSubmit={handleSubmit}
              className="glass-card p-6 rounded-2xl"
            >
              <h2 className="text-lg font-semibold mb-4">
                {activeChatId ? 'Continue chat' : 'Ask your question'}
              </h2>

              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Write your question here..."
                className="w-full h-[220px] p-4 rounded-xl bg-[#17172a] border border-white/10 text-white outline-none resize-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              />

              <button
                type="submit"
                disabled={loading}
                className="generate-btn w-full mt-5 py-3 rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Generating...' : 'Generate Answer'}
              </button>
            </form>

            {/* Response Section */}
            <div className="glass-card p-6 rounded-2xl min-h-[350px]">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold">
                  AI Response
                </h2>
                <span className="text-xs bg-purple-500/10 text-purple-300 px-3 py-1 rounded-full">
                  {activeChatId ? 'Saved in MongoDB' : 'New Chat'}
                </span>
              </div>

              <div className="response-box h-[350px] overflow-y-auto p-5 rounded-xl space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                    {errorMsg}
                  </div>
                )}

                {messages.length === 0 && !loading ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <h3 className="text-lg font-semibold text-gray-200">
                      Your answer will appear here
                    </h3>
                    <p className="text-sm text-gray-500 mt-2">
                      Enter a question to start, or pick a saved chat from the sidebar.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg._id}
                      className={`p-4 rounded-xl ${
                        msg.role === 'user'
                          ? 'bg-purple-500/15 border border-purple-400/20 ml-6'
                          : 'bg-[#17172a]/90 border border-white/5 mr-2'
                      }`}
                    >
                      <div className="text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                        {msg.role === 'user' ? 'You' : 'AI'}
                      </div>
                      {msg.role === 'user' ? (
                        <p className="text-gray-100 whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div className="text-gray-200 leading-7 space-y-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_code]:bg-white/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-[#0b0b18] [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto">
                          <ReactMarkdown>{String(msg.content)}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  ))
                )}

                {loading && (
                  <div className="flex items-center gap-3 text-sm text-gray-400 pt-2">
                    <div className="w-5 h-5 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />
                    <span>Thinking and generating your answer...</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Powered by Ask AI · AI can make mistakes.
        </p>

      </div>
    </div>
  )
}

export default App