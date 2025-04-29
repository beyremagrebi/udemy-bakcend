import mongoose, { model, models, Schema } from "mongoose"
import { IOptionCollege, IQuestionCollege, IQuizCollege } from "../types/quiz.interface";
const optionSchema = new mongoose.Schema<IOptionCollege>({
    text: { type: String, required: true },
    correct: { type: Boolean, default: false },
}, { _id: false });

const questionSchema = new mongoose.Schema<IQuestionCollege>({
    question: { type: String, required: true },
    options: [optionSchema],
    isboolean: { type: Boolean },
    explanation: { type: String }
}, { _id: false });

const quizSchema = new mongoose.Schema<IQuizCollege>({
    title: { type: String, required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'SubjectLycee' },
    lesson: { type: Schema.Types.ObjectId, ref: 'LessonFac' },
    questions: [questionSchema],
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    totalAttempts: { type: Number, default: 0 },
    totalTimeTaken: { type: Number, default: 0 },
    successRate: { type: Number, default: 0 },
    sharedSubject: { type: Schema.Types.ObjectId, ref: "SharedSubjectLycee" },
}, { timestamps: true });

export const QuizCollege =models.QuizCollege || model<IQuizCollege>("QuizCollege", quizSchema, "C-quiz");


