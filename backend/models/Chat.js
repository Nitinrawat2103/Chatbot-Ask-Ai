const mongoose = require("mongoose")

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },
    content: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
)

const chatSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    messages: [messageSchema]
  },
  { timestamps: true }
)

module.exports = mongoose.model("Chat", chatSchema)