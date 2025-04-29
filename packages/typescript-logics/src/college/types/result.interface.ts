import { Types } from "mongoose";


export interface IQuizResultCollege {
  student: Types.ObjectId; 
  quiz: Types.ObjectId; 
  score: number; 
  percentage: number; 
  timeTaken: number; 
  subject?: Types.ObjectId; 
  sharedSubject?: Types.ObjectId; 
  result: any[];
  attempts: number; 
  achieved: string; 
}