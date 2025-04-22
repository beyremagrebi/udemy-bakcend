const rm = new (require("../../utils/RouteManager"))()

const {
    submitQuizResult,
    startQuiz,
    getResultsByQuizId,
    getMostRecentResultByQuizId,
    getResultsByStudent,
    getStudentsQuizzes
} = require("../controllers/resultController")

// Route for submitting quiz result
rm.post("/submit-quiz-result", submitQuizResult)

rm.post("/start-quiz/:quizId", startQuiz)

// Route for getting quiz result by ID
rm.get("/quiz/results/:quizId", getResultsByQuizId)
rm.get("/quiz/result/:quizId", getMostRecentResultByQuizId)
rm.get("/quiz/results-by-students", getResultsByStudent)
rm.get("/students/quizzes/:classId", getStudentsQuizzes)
module.exports = rm
