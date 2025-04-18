import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import { ClasseCollege } from "../../models/classe.model";
import { SessionModelCollege } from "../../models/session.model";
import { TimetableCollege } from "../../models/timetable.model";
import { MainPlanningCollege } from "../../models/mainplanning.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelCollege,
  scholarityConfigType: "College",
  ClasseModel:ClasseCollege,
  TimetableModel:TimetableCollege,
  MainPlanningModel: MainPlanningCollege
  
});

// Create a new timetable config
export const getMainPlanningByConfigIdCollege = async (req: Request, res: Response) => {
  return await sessionService.getMainPlanningByConfigId(req, res);
};

export const getEmploiByMainPlannigCollege = async (req: Request, res: Response) => {
    return await sessionService.getEmploiByMainPlannigID(req, res);
  };
  export const getByTimetableCollege  = async (req: Request, res: Response) => {
    return await sessionService.getByTimetable(req, res);
  };
  export const deleteMainPlannigCollege  = async (req: Request, res: Response) => {
    return await sessionService.deleteMainPlannig(req, res);
  };
  export const updateTimetableDatesByMainPlanningCollege  = async (req: Request, res: Response) => {
    return await sessionService.updateTimetableDatesByMainPlanning(req, res);
  };
  export const getValidatedMainPlannigsCollege  = async (req: Request, res: Response) => {
    const { scholarityConfigId } = req.params; 
    
    try {
      const validatedMainPlannigs = await MainPlanningCollege.find({ 
        ScholarityConfigId: scholarityConfigId, 
        validate: true 
      })
      .populate({
        path: "TimeTables",
        populate: [
          { path: "config", model: "TimetableConfigCollege",},
          { path: "class", model: "ClasseCollege",select:"name"},
          { path: "sessions", model: "SessionCollege" }
        ]
      });
      
  
  
      res.json({ data: validatedMainPlannigs });
    } catch (error) {
      console.error('Error fetching validated MainPlannigs:', error);
      res.status(500).json({ message: 'Error fetching validated MainPlannigs', error });
    }
  
  };
  export const updateValidateCollege  = async (req: Request, res: Response) => {
    return await sessionService.updateValidate(req, res);
  };
  export const createOrUpdateCollege = async (req: Request, res: Response) => {
    return await sessionService.createOrUpdate(req, res);
  };
  export const deleteSessionCollegee = async (req: Request, res: Response) => {
    return await sessionService.deleteSession(req, res);
  };
  export const getPlaningActuelByStudentCollege = async (req: Request, res: Response) => {
    return await sessionService.getPlaningActuelByStudent(req, res);
  };
  export const getPlaningActuelByInstructorIDCollege = async (req: Request, res: Response) => {
    return await sessionService.getPlaningActuelByInstructorID(req, res);
  };

  export const getByInstructorCollege= async (req: Request, res: Response) => {
    return await sessionService.getByInstructor(req, res);
  };



  
  
  

  




