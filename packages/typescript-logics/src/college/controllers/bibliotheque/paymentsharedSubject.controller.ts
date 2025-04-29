import e, { Request, Response } from "express";
import PaymentSharedSubjectService from "../../../services/bibliotheque/paymentSharedSubject.service";
import { ClasseCollege } from "../../models/classe.model";
import { CollegeConfig } from "square/global/models/ScholarityConfig";
import { SharedSubjectCollege } from "../../models/sharedSubject.model";
import { PayementSharedSubjectCollege } from "../../models/paymentSharedSubject.model";

const paymentsharedSubjectService = new PaymentSharedSubjectService({
  ScholarityConfigType: "college",
  ClasseModel:ClasseCollege,
  SharedSubjectModel:SharedSubjectCollege,
  ScholarityConfigModel: CollegeConfig ,
  PaymentSharedSubjectModel : PayementSharedSubjectCollege
  
});

export const createPayementCollege = async (req: Request, res: Response) => {
  return await paymentsharedSubjectService.createPayement(req, res);

};
export const deletePaymentCollege= async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.deletePayment(req, res);
  };

export const getDataForInstructorCollege = async (req:Request,res:Response) => {
    return await paymentsharedSubjectService.getDataForInstructor(req,res)
}  ;

export const getPayementsInstructorCollege = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPayementsInstructor(req, res);
  }; 

  export const getPayementsUtilisateurCollege = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPayementsUtilisateur(req, res);
  };  

  export const getPaymentsStudentsCollege = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.getPaymentsStudents(req, res);
  };  
  export const markPayementAsPaidCollege = async (req: Request, res: Response) => {
    return await paymentsharedSubjectService.markPayementAsPaid(req, res); 
  }



  





  
  
  

  




