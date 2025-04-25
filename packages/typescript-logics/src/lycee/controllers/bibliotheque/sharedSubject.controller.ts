import { Request, Response } from "express";
import { ClasseLycee } from "../../models/classe.model";
import SharedSubjectService from "../../../services/bibliotheque/sharedSubject.service";
import { LyceeConfig } from "square/global/models/ScholarityConfig";
import { SharedSubjectLycee } from "../../models/sharedSubject.model";

const sharedSubjectService = new SharedSubjectService({
  ScholarityConfigType: "lycee",
  SharedSubjectModel:SharedSubjectLycee,
  ScholarityConfigModel: LyceeConfig 

  
});

export const createSharedSubjectLycee = async (req: Request, res: Response) => {
  return await sharedSubjectService.createSharedSubject(req, res);
};
export const getOneSharedSubjectLycee = async (req: Request, res: Response) => {
    return await sharedSubjectService.getOneSharedSubject(req, res);
  };
export const getAllSharedSubjectsLycee = async (req: Request, res: Response) => {
    return await sharedSubjectService.getAllSharedSubjects(req, res);
  };
export const updateSharedSubjectLycee = async (req: Request, res: Response) => {
    return await sharedSubjectService.updateSharedSubject(req, res);
  }; 
export const getSharedSubjectsByIsPaidLycee = async (req: Request, res: Response) => {
    return await sharedSubjectService.getSharedSubjectsByIsPaid(req, res);
  };
  export const  deleteSharedSubjectlycee= async (req: Request, res: Response) => {
    return await sharedSubjectService.deleteSharedSubject(req, res);
  };


  
  
  
  





  
  
  

  




