const rm = new (require("../../utils/RouteManager"))()


const { submitQuizResultCollege, startQuizCollege, getResultsByQuizIdCollege, getMostRecentResultByQuizIdCollege, getResultsByStudentCollege } = require("typescript-logics/college/controllers/bibliotheque/quiz.controller.js");

// Route for submitting quiz result
rm.post("/submit-quiz-result", submitQuizResultCollege)

rm.post("/start-quiz/:quizId", startQuizCollege)

// Route for getting quiz result by ID
rm.get("/quiz/results/:quizId", getResultsByQuizIdCollege)
rm.get("/quiz/result/:quizId", getMostRecentResultByQuizIdCollege)
rm.get("/quiz/results-by-students", getResultsByStudentCollege)
// rm.get("/students/quizzes/:classId", getStudentsQuizzes)
module.exports = rm
