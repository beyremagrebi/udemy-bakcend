const rm = new (require("../../utils/RouteManager"))()


const { submitQuizResultLycee, startQuizLycee, getResultsByQuizIdLycee, getMostRecentResultByQuizIdLycee, getResultsByStudentLycee } = require("typescript-logics/lycee/controllers/bibliotheque/quiz.controller.js");

// Route for submitting quiz result
rm.post("/submit-quiz-result", submitQuizResultLycee)

rm.post("/start-quiz/:quizId", startQuizLycee)

// Route for getting quiz result by ID
rm.get("/quiz/results/:quizId", getResultsByQuizIdLycee)
rm.get("/quiz/result/:quizId", getMostRecentResultByQuizIdLycee)
rm.get("/quiz/results-by-students", getResultsByStudentLycee)
// rm.get("/students/quizzes/:classId", getStudentsQuizzes)
module.exports = rm
