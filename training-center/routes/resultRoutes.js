const rm = new (require("../../utils/RouteManager"))()

const { submitQuizResult, getQuizResult } = require("../controllers/resultController")

// Route for submitting quiz result
rm.post("/submit-quiz-result", submitQuizResult)

// Route for getting quiz result by ID
rm.get("/result/:resultId", getQuizResult)

module.exports = rm
