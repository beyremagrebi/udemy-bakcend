import { Document, Types } from "mongoose";




export interface IOptionLycee {
    text: string;
    correct: boolean;
}



export interface IQuestionLycee {
    question: string;
    options: IOptionLycee[];
    isboolean?: boolean;
    explanation?: string;
}

export interface IQuizLycee extends Document {
    title: string;
    instructor: Types.ObjectId;
    subject?: Types.ObjectId;
    lesson?: Types.ObjectId;
    questions: IQuestionLycee[];
    scholarityConfigId?: Types.ObjectId;
    totalAttempts: number;
    totalTimeTaken: number;
    successRate: number;
    sharedSubject?:Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}