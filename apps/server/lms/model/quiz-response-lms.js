const mongoose = require('mongoose');

const quizResponseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'quizLms', required: true },
    answers: [[Number]],
    scorePercent: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    submittedAt: { type: Date, default: Date.now },
    startTime: { type: Date, default: Date.now },
    endTime: Date,
});
const QuizResponseLms = mongoose.model('quizResponseLms', quizResponseSchema, "quiz-response-lms");
module.exports = QuizResponseLms;
