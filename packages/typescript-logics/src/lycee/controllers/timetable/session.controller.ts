import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import {SessionModelLycee } from "../../models/session.model";
import { ClasseLycee } from "../../models/classe.model";
import { TimetableLycee } from "../../models/timetable.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelLycee,
  scholarityConfigType: "lycee",
  ClasseModel:ClasseLycee,
  TimetableModel:TimetableLycee
});

// Create a new timetable config
export const getMainPlanningByConfigIdLycee = async (req: Request, res: Response) => {
  return await sessionService.getMainPlanningByConfigId(req, res);
};

export const getEmploiByMainPlannigLycee = async (req: Request, res: Response) => {
    return await sessionService.getEmploiByMainPlannigID(req, res);
  };
  export const getByTimetableLycee = async (req: Request, res: Response) => {
    return await sessionService.getByTimetable(req, res);
  };
  export const deleteMainPlannigLycee = async (req: Request, res: Response) => {
    return await sessionService.deleteMainPlannig(req, res);
  };
  export const updateTimetableDatesByMainPlanningLycee = async (req: Request, res: Response) => {
    return await sessionService.updateTimetableDatesByMainPlanning(req, res);
  };
  export const getValidatedMainPlannigsLycee = async (req: Request, res: Response) => {
    return await sessionService.getValidatedMainPlannigs(req, res);
  };
  export const updateValidateLycee = async (req: Request, res: Response) => {
    return await sessionService.updateValidate(req, res);
  };
  export const createOrUpdateLycee = async (req: Request, res: Response) => {
    return await sessionService.createOrUpdate(req, res);
  };
  export const deleteSessionLycee = async (req: Request, res: Response) => {
    return await sessionService.deleteSession(req, res);
  };


  
  
  

  




