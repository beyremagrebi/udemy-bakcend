import { ClasseLycee } from "../../models/classe.model";
import { LyceeConfig } from "square/global/models/ScholarityConfig";
import PayementSharedSubjectLycee from "../../models/paymentSharedSubject.model";
import QuizService from "../../../services/bibliotheque/quiz.service";
import { QuizLycee } from "../../models/quiz.model";
import { Request, Response } from "express";
import { SharedSubjectLycee } from "../../models/sharedSubject.model";

const quizService = new QuizService({
  ScholarityConfigType: "lycee",
  ClasseModel:ClasseLycee,
  SharedSubjectModel:SharedSubjectLycee,
  ScholarityConfigModel: LyceeConfig ,
  PaymentSharedSubjectModel : PayementSharedSubjectLycee,
  QuizModel:QuizLycee

});

export const createQuizLycee = async (req: Request, res: Response) => {
  return await quizService.createQuiz(req, res);
};
export const getQuizzesLycee = async (req: Request, res: Response) => {
  return await quizService.getQuizzes(req, res); 
}
export const updateQuizLycee = async (req: Request, res: Response) => {
  return await quizService.updateQuiz(req, res); 
}
export const deleteQuizLycee = async (req: Request, res: Response) => {
  return await quizService.deleteQuiz(req, res); 
}
export const getQuizByIdLycee = async (req: Request, res: Response) => {
  return await quizService.getQuizById(req, res); 
}
export const getQuizzesBySharedSubjectLycee = async (req: Request, res: Response) => {
  return await quizService.getQuizzesBySharedSubject(req, res); 
}
export const getQuizzesBySubjectLycee = async (req: Request, res: Response) => {
  return await quizService.getQuizzesBySubject(req, res); 
}






  





  
  
  

  




