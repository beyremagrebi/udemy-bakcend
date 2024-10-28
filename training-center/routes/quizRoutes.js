const rm = new (require("../../utils/RouteManager"))()

const {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getQuizzesBySubject,
} = require("../controllers/quizController")

rm.post("/create-quiz", createQuiz)
rm.get("/all-quizzes/:scholarityConfigId", getQuizzes)
rm.get("/get-quiz/:quizId", getQuizById)
rm.get("/quizzes-by-subject/:subject", getQuizzesBySubject);
rm.put("/update-quiz/:quizId", updateQuiz)
rm.delete("/delete-quiz/:quizId", deleteQuiz)

module.exports = rm