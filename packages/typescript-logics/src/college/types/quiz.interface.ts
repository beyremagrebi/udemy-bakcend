import { Document, Types } from "mongoose";




export interface IOptionCollege {
    text: string;
    correct: boolean;
}



export interface IQuestionCollege {
    question: string;
    options: IOptionCollege[];
    isboolean?: boolean;
    explanation?: string;
}

export interface IQuizCollege extends Document {
    title: string;
    instructor: Types.ObjectId;
    subject?: Types.ObjectId;
    lesson?: Types.ObjectId;
    questions: IQuestionCollege[];
    scholarityConfigId?: Types.ObjectId;
    totalAttempts: number;
    totalTimeTaken: number;
    successRate: number;
    sharedSubject?:Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}