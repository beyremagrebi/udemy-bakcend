const router = require('express').Router();
const { submitQuizResult, getQuizResult } = require('../controllers/resultController');
const verifyToken = require('../../middlewares/guardAuth');

// Route for submitting quiz result
router.post('/submit-quiz-result', verifyToken, submitQuizResult);

// Route for getting quiz result by ID
router.get('/result/:resultId', verifyToken, getQuizResult);

module.exports = router;
