import { Request, Response } from "express";
import SharedSubjectService from "../../../services/bibliotheque/sharedSubject.service";
import { CollegeConfig } from "square/global/models/ScholarityConfig";
import { SharedSubjectCollege } from "../../models/sharedSubject.model";

const sharedSubjectService = new SharedSubjectService({
  ScholarityConfigType: "college",
  SharedSubjectModel:SharedSubjectCollege,
  ScholarityConfigModel: CollegeConfig

  
});

export const createSharedSubjectCollege = async (req: Request, res: Response) => {
  console.log("college");
  return await sharedSubjectService.createSharedSubject(req, res);
};
export const getOneSharedSubjectCollege = async (req: Request, res: Response) => {
    return await sharedSubjectService.getOneSharedSubject(req, res);
  };
export const getAllSharedSubjectsCollege = async (req: Request, res: Response) => {
    return await sharedSubjectService.getAllSharedSubjects(req, res);
  };
export const updateSharedSubjectCollege = async (req: Request, res: Response) => {
    return await sharedSubjectService.updateSharedSubject(req, res);
  }; 
export const getSharedSubjectsByIsPaidCollege = async (req: Request, res: Response) => {
    return await sharedSubjectService.getSharedSubjectsByIsPaid(req, res);
  };
  export const  deleteSharedSubjectCollege= async (req: Request, res: Response) => {
    return await sharedSubjectService.deleteSharedSubject(req, res);
  };


  
  
  
  





  
  
  

  




