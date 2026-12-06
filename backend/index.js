let express = require("express")
let cors = require("cors")
require("dotenv").config()
let {GoogleGenerativeAI} = require("@google/generative-ai")
let app = express()

app.use(cors())
app.use(express.json())

let genAI = new GoogleGenerativeAI(process.env.KEY)
let model = genAI.getGenerativeModel({model:"gemini-3.5-flash"})



   app.post('/ask', async (req, res) => {
  try {
    let { question } = req.body;

    let data = await model.generateContent(question);
    let finalData = data.response.text();

    res.status(200).send({
      _status: true,
      _message: "Content Found..",
      finalData
    });

  } catch (error) {
    console.log("Gemini Error:", error.message);

    res.status(error.status || 500).send({
      _status: false,
      _message: error.status === 503
        ? "Gemini is busy. Please try again in a moment."
        : "Something went wrong."
    });
  }
});

app.listen(process.env.PORT, () => {
    console.log("Server Start");
})