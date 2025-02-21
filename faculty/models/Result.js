const mongoose = require('mongoose');
const { Schema } = mongoose;

const resultSchema = new Schema({
    // TODO Check
    student: { type: mongoose.Types.ObjectId, ref: "User", required: true },       // Reference to the User (student)
    quiz: { type: mongoose.Types.ObjectId, ref: "QuizFaculty", required: true },    // Reference to the Quiz
    score: { type: Number, required: true },                                       // Number of correct answers
    percentage: { type: Number, required: true },                                  // Success percentage
    timeTaken: { type: Number, required: true },                                   // Time taken to complete the quiz in minutes
    subject: { type: mongoose.Types.ObjectId, ref: 'SubjectFaculty' },              // Reference to the Subject
    sharedSubject: { type: mongoose.Types.ObjectId, ref: "SharedSubjectFaculty" },
    result: { type: Array, default: [] },                                          // Detailed results of each question
    attempts: { type: Number, default: 0 },                                        // Number of attempts                          
    achieved: { type: String, default: '' },                                       // Achievement status (e.g., 'Pass' or 'Fail')
}, { timestamps: true });                                                          // Add timestamps

const Result = mongoose.model(
    "ResultFaculty",
    resultSchema,
    "ResultFaculties",
    { strict: false }
);

module.exports = Result;
