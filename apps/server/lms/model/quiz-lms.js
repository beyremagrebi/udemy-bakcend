const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    text: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswers: [{ type: Number, required: true }],
    type: {
        type: String,
        enum: ['single', 'multiple'],
        default: 'single',
    },

});

const quizSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    questions: [questionSchema],
    duration: {
        type: Number,
        required: true,
    },
    maxAttempts: { type: Number, default: 1 }, 
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
    totalQuestion:{
        type:Number
    },
    createdAt: { type: Date, default: Date.now },
});

const QuizLMs = mongoose.model('quizLms', quizSchema, 'quiz-lms');

module.exports = QuizLMs;
