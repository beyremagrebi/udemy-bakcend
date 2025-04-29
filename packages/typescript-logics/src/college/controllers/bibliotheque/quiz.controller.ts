import QuizService from "../../../services/bibliotheque/quiz.service";
import { ClasseCollege } from "../../models/classe.model";
import { QuizCollege } from "../../models/quiz.model";
import { Request, Response } from "express";
import { SharedSubjectCollege } from "../../models/sharedSubject.model";
import { PayementSharedSubjectCollege } from "../../models/paymentSharedSubject.model";
import { LessonCollege } from "../../models/lesson.model";
import { QuizLycee } from "../../../lycee/models/quiz.model";
import ResultCollege from "../../models/result.model";

const quizService = new QuizService({
  ScholarityConfigType: "college",
  ClasseModel:ClasseCollege,
  SharedSubjectModel:SharedSubjectCollege,
  ScholarityConfigModel: ClasseCollege ,
  PaymentSharedSubjectModel : PayementSharedSubjectCollege,
  QuizModel:QuizCollege,
  LessionModel:LessonCollege,
  QuizresultModel : ResultCollege ,

});


export const createQuizCollege = async (req: Request, res: Response) => {
  return await quizService.createQuiz(req, res);
};
export const getQuizzesCollege = async (req: Request, res: Response) => {
  return await quizService.getQuizzes(req, res); 
}
export const updateQuizCollege = async (req: Request, res: Response) => {
  return await quizService.updateQuiz(req, res); 
}
export const deleteQuizCollege = async (req: Request, res: Response) => {
  return await quizService.deleteQuiz(req, res); 
}
export const getQuizByIdCollege = async (req: Request, res: Response) => {
  return await quizService.getQuizById(req, res); 
}
export const getQuizzesBySharedSubjectCollege = async (req: Request, res: Response) => {
  return await quizService.getQuizzesBySharedSubject(req, res); 
}
export const getQuizzesBySubjectCollege = async (req: Request, res: Response) => {
  return await quizService.getQuizzesBySubject(req, res); 
}

export const submitQuizResultCollege = async (req: Request, res: Response) => {
  return await quizService.submitQuizResult(req, res);
}

export const startQuizCollege = async (req: Request, res: Response) => {
  return await quizService.startQuiz(req, res); 
}
export const getResultsByQuizIdCollege = async (req: Request, res: Response) => {
  return await quizService.getResultsByQuizId(req, res); 
}

export const getMostRecentResultByQuizIdCollege = async (req: Request, res: Response) => {
  return await quizService.getMostRecentResultByQuizId(req, res); 
}
export const getResultsByStudentCollege = async (req: Request, res: Response) => {
  return await quizService.getResultsByStudent(req, res); 
}





  





  
  
  

  




