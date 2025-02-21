const mongoose = require('mongoose');
const { Schema } = mongoose;

// Define the Option schema
const optionSchema = new Schema({
    text: { type: String, required: true },           // Answer text
    correct: { type: Boolean, default: false },       // Boolean indicating if the answer is correct
}, { _id: false });

// Define the Question schema
const questionSchema = new Schema({
    question: { type: String, required: true },       // The question text
    options: [optionSchema],
    isboolean: { type: Boolean },                   // Array of answer options
    explanation: { type: String }                     // Explanation for the question
}, { _id: false });

// Define the Quiz schema
const quizSchema = new Schema({
    title: { type: String, required: true },   // Title of the quiz
    instructor: { type: mongoose.Types.ObjectId, ref: "User", required: true }, // Instructor who created the quiz
    subject: { type: mongoose.Types.ObjectId, ref: 'SubjectFaculty' }, // Subject the quiz belongs to
    lesson: { type: mongoose.Types.ObjectId, ref: 'LessonFac' }, // Lesson the quiz belongs to
    questions: [questionSchema],                    // Array of questions in the quiz
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" }, // Reference to ScholarityConfig
    totalAttempts: { type: Number, default: 0 },     // Total number of times the quiz has been attempted
    totalTimeTaken: { type: Number, default: 0 },    // Total time taken to complete the quiz in minutes
    successRate: { type: Number, default: 0 },       // Success rate of the quiz (percentage)
    sharedSubject: { type: mongoose.Types.ObjectId, ref: "SharedSubjectFaculty" },
}, { timestamps: true });

const Quiz = mongoose.model("QuizFaculty", quizSchema, "QuizFaculties", { strict: false });

module.exports = Quiz;
