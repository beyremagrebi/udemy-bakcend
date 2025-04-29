
import { Schema, model, Types, Document } from 'mongoose';
import { IQuizResultCollege } from '../types/result.interface';


const resultSchema = new Schema<IQuizResultCollege>({
    student: { type: Schema.Types.ObjectId, ref: "User", required: true }, 
    quiz: { type: Schema.Types.ObjectId, ref: "QuizCollege", required: true }, 
    score: { type: Number, required: true }, 
    percentage: { type: Number, required: true }, 
    timeTaken: { type: Number, required: true }, 
    subject: { type: Types.ObjectId, ref: 'SubjectCollege' },
    sharedSubject: { type: Types.ObjectId, ref: "SharedSubjectCollege" },
    result: { type: Schema.Types.Mixed, default: [] }, 
    attempts: { type: Number, default: 0 }, 
    achieved: { type: String, default: '' }, 
  }, { timestamps: true }); 
  
  // Create the model for the Result document
  const ResultCollege = model<IQuizResultCollege>(
    "ResultCollege",
    resultSchema
  );
  
  export default ResultCollege;



