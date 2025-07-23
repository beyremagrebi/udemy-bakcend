const { getQuizResponsesByUser, submitQuiz, startQuiz, autoSubmitQuiz } = require("../controller/quiz-response-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.get("/get-my-responses-quiz",getQuizResponsesByUser )
rm.post("/submit-quiz/:quizId",submitQuiz)
rm.post("/start-quiz/:quizId",startQuiz)
rm.post("/auto-submit/:quizId",autoSubmitQuiz)


module.exports = rm;