const { getQuizResponsesByUser, submitQuiz, startQuiz, autoSubmitQuiz, getQuizResponseByQuizId } = require("../controller/quiz-response-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.get("/get-my-responses-quiz",getQuizResponsesByUser )
rm.get("/get-my-response-quiz/:quizId",getQuizResponseByQuizId )
rm.post("/submit-quiz/:quizId",submitQuiz)
rm.post("/start-quiz/:quizId",startQuiz)
rm.post("/auto-submit/:quizId",autoSubmitQuiz)


module.exports = rm;