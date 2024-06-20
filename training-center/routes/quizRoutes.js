const router = require('express').Router();
const {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz
} = require('../controllers/quizController');
const verifyToken = require('../../middlewares/guardAuth');

router.post("/create-quiz", verifyToken, createQuiz);
router.get("/all-quizzes/:scholarityConfigId", verifyToken, getQuizzes);
router.get("/get-quiz/:quizId", verifyToken, getQuizById);
router.put("/update-quiz/:quizId", verifyToken, updateQuiz);
router.delete("/delete-quiz/:quizId", verifyToken, deleteQuiz);

module.exports = router;
