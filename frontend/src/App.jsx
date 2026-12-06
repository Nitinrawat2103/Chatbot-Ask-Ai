
import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {

  const [question, setQuestion] = useState(' ')
  let [data, setData] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await axios.post(
        'http://localhost:8000/ask',
        { question }
      )

      if (res.data._status) {
        setData(res.data.finalData)
      } else {
        setData(res.data._message)
      }

    } catch (error) {
      setData(
        error.response?.data?._message ||
        "Something went wrong. Please try again."
      )
    }

    console.log(question)
  }

  return (
    <>
      <div className="min-h-screen bg-[#0b0b18] text-white px-4 py-8">

        <div className="max-w-[1200px] mx-auto">

          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Ask <span className="text-purple-400">AI</span>
            </h1>

            <p className="text-gray-400 mt-3">
              Ask anything. Get intelligent answers.
            </p>
          </div>

          {/* Main Container */}
          <div className="grid grid-cols-1 md:grid-cols-[35%_auto] gap-6">

            {/* Input Section */}
            <form
              onSubmit={handleSubmit}
              className="glass-card p-6 rounded-2xl"
            >
              <h2 className="text-lg font-semibold mb-4">
                Ask your question
              </h2>

              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Write your question here..."
                className="w-full h-[220px] p-4 rounded-xl bg-[#17172a] border border-white/10 text-white outline-none resize-none transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              />

              <button
                type="submit"
                className="generate-btn w-full mt-5 py-3 rounded-xl font-semibold"
              >
                Generate Answer
              </button>
            </form>

            {/* Response Section */}
            <div className="glass-card p-6 rounded-2xl min-h-[350px]">

              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold">
                  AI Response
                </h2>

                <span className="text-xs bg-purple-500/10 text-purple-300 px-3 py-1 rounded-full">
                  Bayatree AI
                </span>
              </div>

              <div className="response-box h-[350px] overflow-y-auto p-5 rounded-xl">

                {data ? (
                  <div className="text-gray-200 leading-8 whitespace-pre-wrap">
                    {data}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center">

                    {/* <div className="text-5xl text-purple-400 mb-4">
                      ✧
                    </div> */}

                    <h3 className="text-lg font-semibold text-gray-200">
                      Your answer will appear here
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Enter a question and click Generate.
                    </p>

                  </div>
                )}

              </div>
            </div>

          </div>

          {/* Footer */}
          <p className="text-center text-xs text-gray-500 mt-8">
            Powered by Ask AI · AI can make mistakes.
          </p>

        </div>
      </div>
    </>
  )
}

export default App
