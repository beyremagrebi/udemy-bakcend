import mongoose, { model, models, Schema } from "mongoose"
import { IOptionLycee, IQuestionLycee, IQuizLycee } from "../types/quiz.interface";
const optionSchema = new mongoose.Schema<IOptionLycee>({
    text: { type: String, required: true },
    correct: { type: Boolean, default: false },
}, { _id: false });

// Define the Question schema
const questionSchema = new mongoose.Schema<IQuestionLycee>({
    question: { type: String, required: true },
    options: [optionSchema],
    isboolean: { type: Boolean },
    explanation: { type: String }
}, { _id: false });

// Define the Quiz schema
const quizSchema = new mongoose.Schema<IQuizLycee>({
    title: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'SubjectLycee' },
    lesson: { type: Schema.Types.ObjectId, ref: 'LessonLycee' },
    questions: [questionSchema],
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    totalAttempts: { type: Number, default: 0 },
    totalTimeTaken: { type: Number, default: 0 },
    successRate: { type: Number, default: 0 },
    sharedSubject: { type: Schema.Types.ObjectId, ref: "SharedSubjectLycee" },
}, { timestamps: true });


export const QuizLycee =models.QuizLycee || model<IQuizLycee>("QuizLycee", quizSchema, "L-quiz");

