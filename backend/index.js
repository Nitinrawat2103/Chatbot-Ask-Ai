let express = require("express")
let cors = require("cors")
let mongoose = require("mongoose")
require("dotenv").config()
let { GoogleGenerativeAI } = require("@google/generative-ai")
let Chat = require("./models/Chat")

let app = express()

app.use(cors())
app.use(express.json())

let genAI = new GoogleGenerativeAI(process.env.KEY)
let model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" })

function makeTitle(text) {
  let clean = text.trim().replace(/\s+/g, " ")
  return clean.length > 36 ? `${clean.slice(0, 36)}...` : clean
}

// Get all saved chats (newest first)
app.get("/chats", async (req, res) => {
  try {
    let chats = await Chat.find().sort({ updatedAt: -1 })
    res.status(200).send({
      _status: true,
      _message: "Chats loaded.",
      chats
    })
  } catch (error) {
    console.log("Fetch Chats Error:", error.message)
    res.status(500).send({
      _status: false,
      _message: "Failed to load chats."
    })
  }
})

// Ask Gemini and save to existing chat or create a new chat
app.post("/ask", async (req, res) => {
  try {
    let { question, chatId } = req.body

    if (!question || !question.trim()) {
      return res.status(400).send({
        _status: false,
        _message: "Question is required."
      })
    }

    let trimmedQuestion = question.trim()
    let data = await model.generateContent(trimmedQuestion)
    let finalData = data.response.text()

    let chat = null
    if (chatId) {
      chat = await Chat.findById(chatId)
    }

    if (!chat) {
      chat = new Chat({
        title: makeTitle(trimmedQuestion),
        messages: []
      })
    }

    chat.messages.push(
      { role: "user", content: trimmedQuestion },
      { role: "assistant", content: finalData }
    )

    await chat.save()

    let chats = await Chat.find().sort({ updatedAt: -1 })

    res.status(200).send({
      _status: true,
      _message: "Content Found..",
      finalData,
      chat,
      chats
    })
  } catch (error) {
    console.log("Gemini / DB Error:", error.message)
    res.status(error.status || 500).send({
      _status: false,
      _message:
        error.status === 503
          ? "Gemini is busy. Please try again in a moment."
          : "Something went wrong."
    })
  }
})

// Delete a saved chat by id
app.delete("/chats/:id", async (req, res) => {
  try {
    await Chat.findByIdAndDelete(req.params.id)
    let chats = await Chat.find().sort({ updatedAt: -1 })

    res.status(200).send({
      _status: true,
      _message: "Chat deleted.",
      chats
    })
  } catch (error) {
    console.log("Delete Chat Error:", error.message)
    res.status(500).send({
      _status: false,
      _message: "Failed to delete chat."
    })
  }
})

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB")
    app.listen(process.env.PORT || 8000, () => {
      console.log("Server Start")
    })
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message)
  })