
import { Schema, model, Types, Document } from 'mongoose';
import { IQuizResultLycee } from '../types/result.interface';


const resultSchema = new Schema<IQuizResultLycee>({
    student: { type: Schema.Types.ObjectId, ref: "User", required: true }, 
    quiz: { type: Schema.Types.ObjectId, ref: "QuizLycee", required: true }, 
    score: { type: Number, required: true }, 
    percentage: { type: Number, required: true }, 
    timeTaken: { type: Number, required: true }, 
    subject: { type: Types.ObjectId, ref: 'SubjectLycee' },
    sharedSubject: { type: Types.ObjectId, ref: "SharedSubjectLycee" },
    result: { type: Schema.Types.Mixed, default: [] }, 
    attempts: { type: Number, default: 0 }, 
    achieved: { type: String, default: '' }, 
  }, { timestamps: true }); 
  
  // Create the model for the Result document
  const ResultLycee = model<IQuizResultLycee>(
    "ResultLycee",
    resultSchema
  );
  
  export default ResultLycee;



