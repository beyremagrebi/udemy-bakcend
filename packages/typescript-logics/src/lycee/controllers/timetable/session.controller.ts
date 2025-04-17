import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import {SessionModelLycee } from "../../models/session.model";
import { ClasseLycee } from "../../models/classe.model";
import { TimetableLycee } from "../../models/timetable.model";
import { MainPlanningLycee } from "../../models/mainplanning.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelLycee,
  scholarityConfigType: "lycee",
  ClasseModel:ClasseLycee,
  TimetableModel:TimetableLycee,
  MainPlanningModel: MainPlanningLycee
  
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
    const { scholarityConfigId } = req.params; 
    
    try {
      const validatedMainPlannigs = await MainPlanningLycee.find({ 
        ScholarityConfigId: scholarityConfigId, 
        validate: true 
      })
      .populate({
        path: "TimeTables",
        populate: [
          { path: "config", model: "TimetableConfigLycee",},
          { path: "class", model: "ClasseLycee",select:"name"},
          { path: "sessions", model: "SessionLycee" }
        ]
      });
      
  
  
      res.json({ data: validatedMainPlannigs });
    } catch (error) {
      console.error('Error fetching validated MainPlannigs:', error);
      res.status(500).json({ message: 'Error fetching validated MainPlannigs', error });
    }
  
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
  export const getPlaningActuelByStudentLycee = async (req: Request, res: Response) => {
    return await sessionService.getPlaningActuelByStudent(req, res);
  };
  export const getPlaningActuelByInstructorIDLycee = async (req: Request, res: Response) => {
    return await sessionService.getPlaningActuelByInstructorID(req, res);
  };

  export const getByInstructorLycee = async (req: Request, res: Response) => {
    return await sessionService.getByInstructor(req, res);
  };



  
  
  

  




