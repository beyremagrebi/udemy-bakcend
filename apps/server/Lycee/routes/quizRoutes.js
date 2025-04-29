const rm = new (require("../../utils/RouteManager"))()
const { createQuizLycee, getQuizzesLycee, getQuizByIdLycee, getQuizzesBySubjectLycee, updateQuizLycee, deleteQuizLycee, getQuizzesBySharedSubjectLycee } = require("typescript-logics/lycee/controllers/bibliotheque/quiz.controller.js");
rm.post("/create-quiz", createQuizLycee);
rm.get("/all-quizzes/:scholarityConfigId",getQuizzesLycee);
rm.get("/get-quiz/:quizId", getQuizByIdLycee)
rm.get("/quizzes-by-shared-subject/:sharedSubject",getQuizzesBySharedSubjectLycee);
rm.get("/quizzes-by-subject/:subject", getQuizzesBySubjectLycee);
rm.put("/update-quiz/:quizId",updateQuizLycee);
rm.delete("/delete-quiz/:quizId",deleteQuizLycee);
module.exports = rm;