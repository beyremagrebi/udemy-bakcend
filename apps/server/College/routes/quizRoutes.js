const rm = new (require("../../utils/RouteManager"))()
const { createQuizCollege, getQuizzesCollege, getQuizByIdCollege, getQuizzesBySharedSubjectCollege, getQuizzesBySubjectCollege, updateQuizCollege, deleteQuizCollege } = require("typescript-logics/college/controllers/bibliotheque/quiz.controller.js");
rm.post("/create-quiz", createQuizCollege);
rm.get("/all-quizzes/:scholarityConfigId",getQuizzesCollege);
rm.get("/get-quiz/:quizId", getQuizByIdCollege)
rm.get("/quizzes-by-shared-subject/:sharedSubject",getQuizzesBySharedSubjectCollege);
rm.get("/quizzes-by-subject/:subject", getQuizzesBySubjectCollege);
rm.put("/update-quiz/:quizId",updateQuizCollege);
rm.delete("/delete-quiz/:quizId",deleteQuizCollege);
module.exports = rm;