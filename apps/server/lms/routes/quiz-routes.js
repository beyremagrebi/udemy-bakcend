const { createQuiz, getAllQuizzes, updateQuiz, deleteQuiz, getQuizById } = require("../controller/quiz-lms-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.post("/create-quiz",createQuiz )
rm.get("/get-all-quizzes",getAllQuizzes)
rm.put("/update-quiz/:quizId",updateQuiz)
rm.delete("/delete/:quizId",deleteQuiz)
rm.get('/get-quiz/:quizId',getQuizById)
module.exports = rm;