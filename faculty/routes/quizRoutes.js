const rm = new (require("../../utils/RouteManager"))()
const controller = require("../controllers/quizController");

rm.post("/create-quiz", controller.createQuiz);
rm.get("/all-quizzes/:scholarityConfigId", controller.getQuizzes);
rm.get("/get-quiz/:quizId", controller.getQuizById)
rm.get("/quizzes-by-shared-subject/:sharedSubject", controller.getQuizzesBySharedSubject);
rm.get("/quizzes-by-subject/:subject", controller.getQuizzesBySubject);
rm.put("/update-quiz/:quizId", controller.updateQuiz);
rm.delete("/delete-quiz/:quizId", controller.deleteQuiz);
module.exports = rm;