const startBtn = document.getElementById('start-btn')
const difficultySelect = document.getElementById('difficulty-select')
const interviewScreen = document.getElementById('interview-screen')
const homeScreen = document.getElementById('home-screen')
const questionText = document.getElementById('question-text')
const questionLabel = document.getElementById('question-label')
const answerInput = document.getElementById('answer-input')
const submitBtn = document.getElementById('submit-btn')
const progressBar = document.getElementById('progress-bar')
const restartBtn = document.getElementById('restart-btn')

let currentQuestion = 0
let selectedDifficulty = ''
let questions = []
let userAnswers = []

const totalQuestions = 5

startBtn.addEventListener('click', async function() {
    selectedDifficulty = difficultySelect.value
    homeScreen.style.display = 'none'
    interviewScreen.style.display = 'block'
    questionText.style.textAlign = 'center'
    questionText.style.fontSize = '21px'
    questionText.textContent = 'Generating your questions...'
    questionLabel.textContent = 'Please wait...'
    submitBtn.disabled = true

    questions = await generateQuestions(selectedDifficulty)
    currentQuestion = 0
    userAnswers = []
    submitBtn.disabled = false
    showQuestion()
})

async function generateQuestions(difficulty) {
    let technicalGuidance = ''
    if (difficulty === 'Easy') {
        technicalGuidance = 'Keep technical questions very basic: simple definitions (e.g. difference between an array and a stack), basic syntax concepts, or beginner logic problems. NO algorithms, NO Big-O analysis, NO system design.'
    } else if (difficulty === 'Medium') {
        technicalGuidance = 'Technical questions should cover common data structures (trees, queues, hash maps), basic algorithmic thinking, and simple problem-solving. Light complexity discussion is fine, but avoid advanced system design.'
    } else if (difficulty === 'Hard') {
        technicalGuidance = 'Technical questions can include algorithmic complexity, optimization tradeoffs, edge cases, and light system design thinking appropriate for a strong intern candidate.'
    }

    const response = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            messages: [{
                role: 'user',
                content: `Generate exactly 5 interview questions for an entry-level software engineering internship candidate, at ${difficulty} difficulty level.

Include a mix of:
- 2 technical questions: ${technicalGuidance}
- 3 growth-focused questions: designed to assess the candidate's future potential - how they learn new things, how they handle challenges or failure, their motivation, or adaptability. These should NOT be technical/coding questions.

Return ONLY a JSON array of 5 strings, no explanation. Example: ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]`
            }]
        })
    })
    const data = await response.json()
    const text = data.content[0].text
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
}

function showQuestion() {
    questionLabel.textContent = 'Question ' + (currentQuestion + 1) + ' of ' + totalQuestions
    questionText.textContent = questions[currentQuestion]
    answerInput.value = ''
    answerInput.style.display = 'block'
    submitBtn.style.display = 'block'
    progressBar.style.width = (currentQuestion / totalQuestions * 100) + '%'
    submitBtn.textContent = currentQuestion === totalQuestions - 1 ? 'Submit Interview →' : 'Next Question →'
}

submitBtn.addEventListener('click', async function() {
    if (answerInput.value.trim() === '') {
        alert('Please write an answer first!')
        return
    }

    userAnswers.push({
        question: questions[currentQuestion],
        answer: answerInput.value
    })

    currentQuestion = currentQuestion + 1

    if (currentQuestion >= totalQuestions) {
        showFeedbackScreen()
    } else {
        showQuestion()
    }
})

async function showFeedbackScreen() {
    progressBar.style.width = '100%'
    questionLabel.textContent = 'Generating feedback...'
    questionText.textContent = 'AI is reviewing your answers, please wait...'
    answerInput.style.display = 'none'
    submitBtn.style.display = 'none'

    const report = await getAllFeedback()

    questionLabel.textContent = 'Your Interview Report'
    questionText.style.textAlign = 'center'
    questionText.style.fontSize = '15px'
    questionText.innerHTML = renderFeedback(report)
    restartBtn.style.display = 'block'
}

async function getAllFeedback() {
    const answersText = userAnswers.map((item, index) =>
        `Q${index + 1}: ${item.question}\nAnswer: ${item.answer}`
    ).join('\n\n')

    const response = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            messages: [{
                role: 'user',
                content: `You are an interviewer reviewing an entry-level internship candidate's mock interview answers, conducted at ${selectedDifficulty} difficulty.

${answersText}

Give a short, honest, direct review in exactly 1-2 sentences about what they specifically need to fix or work on to grow as a software engineer. Be specific, not generic.

Return ONLY valid JSON in this exact structure, no explanation:
{
  "score": 7,
  "feedback": "your 1-2 sentence feedback here"
}

Score is out of 10.`
            }]
        })
    })

    const data = await response.json()
    const text = data.content[0].text
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
}

function renderFeedback(report) {
    let html = ''
    html += `<div class="overall-score"><span class="num">${report.score}</span><span class="out-of">/10</span></div>`
    html += `<div class="tip-box">${report.feedback}</div>`
    return html
}

restartBtn.addEventListener('click', function() {
    interviewScreen.style.display = 'none'
    homeScreen.style.display = 'block'
    restartBtn.style.display = 'none'
})