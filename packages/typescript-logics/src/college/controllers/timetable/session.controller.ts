import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import { ClasseCollege } from "../../models/classe.model";
import { SessionModelCollege } from "../../models/session.model";
import { TimetableCollege } from "../../models/timetable.model";
import { MainPlanningCollege } from "../../models/mainplanning.model";
import { getSalleModel } from "../../../square/models/salle.model";
import { calculateDayTimeSlots, checkSessionAvailability } from "../Helper/timetableHelper";
import { ReviouCollege } from "../../models/revious.model";
import { AttendanceInstructorCollege } from "../../models/attendanceInstrcutor.model";
import moment from "moment";
import TimetableConfigCollege from "../../models/timetable.config.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelCollege,
  scholarityConfigType: "College",
  ClasseModel:ClasseCollege,
  TimetableModel:TimetableCollege,
  MainPlanningModel: MainPlanningCollege,
  ReviouModel : ReviouCollege,
  AttendanceModel : AttendanceInstructorCollege 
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
       const { timetable } = req.body;
       try {
         let session;
         let savedSession;
     
         console.log(req.body);
     
         const planing = await TimetableCollege.findById(timetable);
         if (!planing) return res.status(404).json({ message: "Planing not found" });
     
         if (req.query.id) {
           session = await SessionModelCollege.findById(req.query.id);
           if (!session) return res.status(404).json({ message: "Session not found" });
     
           session.set(req.body);
           await session.save();
     
           if (!(await checkSessionAvailability(res, session))) {
             return;
           }
         } else {
           const newSession = new SessionModelCollege(req.body);
           savedSession = await newSession.save();
     
           // Push session ID to the timetable
           (planing.sessions as any ).push(savedSession._id);
           await planing.save();
     
           if (!(await checkSessionAvailability(res, savedSession))) {
             await savedSession.deleteOne(); // Rollback
             return;
           }
     
           const ROOOM = await getSalleModel("college").findById(req.body.room);
           const attendance = new AttendanceInstructorCollege({
            session: savedSession._id,
            bloc:ROOOM!.bloc,
            salle: ROOOM!._id,
            mainPlaning: req.body.mainPlannig,
            status: [],
          });
          await attendance.save();

         }
     
         const populatedSession = await SessionModelCollege.populate(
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
    export const voteMainPlaningCollege = async (req: Request, res: Response) => {
      return await sessionService.voteMainPlaning(req, res);
    };
      export const getAllAttendancebyBlocCollege = async (req: Request, res: Response) => {
        return await sessionService.getAllAttendancebyBloc(req, res);
      };
   export const updateAttendanceSpecificStatusCollege = async (req: Request, res: Response) => {
      return await sessionService.updateAttendanceSpecificStatus(req, res);
    };
    export const updateAttendanceCollege = async (req: Request, res: Response) => {
      return await sessionService.updateAttendance(req, res);
    };

    export const getInstructorSessionsCollege = async (req: Request, res: Response) => {
      return await sessionService.getInstructorSessions(req, res);
    };
    
    
  
   



  
  
  

  




