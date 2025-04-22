import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import {SessionModelLycee } from "../../models/session.model";
import { ClasseLycee } from "../../models/classe.model";
import { TimetableLycee } from "../../models/timetable.model";
import { MainPlanningLycee } from "../../models/mainplanning.model";
import { getSalleModel } from "../../../square/models/salle.model";
import { calculateDayTimeSlots, checkSessionAvailability } from "../Helper/timetableHelper";
import { ReviouLycee } from "../../models/revious.model";
import { AttendanceInstructorLycee } from "../../models/attendanceInstructor.model";
import moment from "moment";
import TimetableConfigLycee from "../../models/timetable.config.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelLycee,
  scholarityConfigType: "lycee",
  ClasseModel:ClasseLycee,
  TimetableModel:TimetableLycee,
  MainPlanningModel: MainPlanningLycee,
  ReviouModel :ReviouLycee,
  AttendanceModel : AttendanceInstructorLycee 

  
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
          const { timetable } = req.body;
          try {
            let session;
            let savedSession;
        
            console.log(req.body);
        
            const planing = await TimetableLycee.findById(timetable);
           
            if (!planing) return res.status(404).json({ message: "Planing not found" });
        
            if (req.query.id) {
              session = await SessionModelLycee.findById(req.query.id);
              if (!session) return res.status(404).json({ message: "Session not found" });
            
              session.set(req.body);
              await session.save();
            
              const { roomBusy, instructorBusy } = await checkSessionAvailability(session);
            
              if (roomBusy) return res.status(400).json({ message: "The chosen room is not available at this time" });
              if (instructorBusy) return res.status(400).json({ message: "The chosen instructor is not available at this time" });
            
            } else {
              const newSession = new SessionModelLycee(req.body);
              savedSession = await newSession.save();
              planing.sessions.push(savedSession._id);
              await planing.save();
            
              const { roomBusy, instructorBusy } = await checkSessionAvailability(savedSession);
            
              if (roomBusy || instructorBusy) {
                await savedSession.deleteOne(); // Rollback
                return res.status(400).json({
                  message: roomBusy
                    ? "The chosen room is not available at this time"
                    : "The chosen instructor is not available at this time"
                });
              }
            
              const ROOOM = await getSalleModel("lycee").findById(req.body.room);
              console.log("Room info:", ROOOM);
                  const attendance = new AttendanceInstructorLycee({
                          session: savedSession._id,
                          bloc:ROOOM!.bloc,
                          salle: ROOOM!._id,
                          mainPlaning: req.body.mainPlannig,
                          status: [],
                        });
                        await attendance.save();
            }
        
            const populatedSession = await SessionModelLycee.populate(
              session ?? savedSession,
              [
                { path: "subject" },
                { path: "subjectType" },
                { path: "instructor" },
                { path: "class" },
                { path: "room" },
              ]
            );
        
            return res.json({ data: populatedSession });
        
          } catch (error) {
            console.error("Error in createOrUpdate:", error);
            return res.status(500).json({ message: "Error processing session.", error });
          }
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

  export const voteMainPlaningLycee = async (req: Request, res: Response) => {
    return await sessionService.voteMainPlaning(req, res);
  };
  export const getAllAttendancebyBlocLycee = async (req: Request, res: Response) => {
    return await sessionService.getAllAttendancebyBloc(req, res);
  };
  export const updateAttendanceSpecificStatusLycee = async (req: Request, res: Response) => {
    return await sessionService.updateAttendanceSpecificStatus(req, res);
  };
  export const updateAttendanceLycee = async (req: Request, res: Response) => {
    return await sessionService.updateAttendance(req, res);
  };
   export const getInstructorSessionsLycee = async (req: Request, res: Response) => {
        return await sessionService.getInstructorSessions(req, res);
      };
      
  
  
  
  





  
  
  

  




