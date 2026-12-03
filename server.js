const express = require('express')
const cors = require('cors')
const Groq = require('groq-sdk')
require('dotenv').config()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(__dirname))

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

app.post('/api/interview', async function (req, res) {
  try {
    const { messages } = req.body

    const completion = await groq.chat.completions.create({
      messages: messages,
      model: 'model: 'qwen/qwen3.8-27b''
    })

    const text = completion.choices[0].message.content

    res.json({
      content: [{ text: text }]
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

const PORT = process.env.PORT || 3000

app.listen(PORT, function () {
  console.log(`Server running on http://localhost:${PORT}`)
})
