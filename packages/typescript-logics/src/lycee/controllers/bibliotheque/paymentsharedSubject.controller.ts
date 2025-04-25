import e, { Request, Response } from "express";
import { ClasseLycee } from "../../models/classe.model";
import { LyceeConfig } from "square/global/models/ScholarityConfig";
import PaymentSharedSubjectService from "../../../services/bibliotheque/paymentSharedSubject.service";
import PayementSharedSubjectLycee from "../../models/paymentSharedSubject.model";
import { SharedSubjectLycee } from "../../models/sharedSubject.model";

const paymentsharedSubjectService = new PaymentSharedSubjectService({
  ScholarityConfigType: "lycee",
  ClasseModel:ClasseLycee,
  SharedSubjectModel:SharedSubjectLycee,
  ScholarityConfigModel: LyceeConfig ,
  PaymentSharedSubjectModel : PayementSharedSubjectLycee

  
});

export const createPayementLycee = async (req: Request, res: Response) => {
  return await paymentsharedSubjectService.createPayement(req, res);

};
export const deletePaymentLycee = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.deletePayment(req, res);
  };

export const getDataForInstructorLycee = async (req:Request,res:Response) => {
    return await paymentsharedSubjectService.getDataForInstructor(req,res)
}  ;

export const getPayementsInstructorLycee = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPayementsInstructor(req, res);
  }; 

  export const getPayementsUtilisateurLycee = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPayementsUtilisateur(req, res);
  };  

  export const getPaymentsStudents = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPaymentsStudents(req, res);
  };  
  export const markPayementAsPaidLycee = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.markPayementAsPaid(req, res); 
  }



  





  
  
  

  




