import mongoose, { Model } from 'mongoose';
import { Request, Response } from 'express';
import { checkSessionAvailability } from '../../lycee/controllers/Helper/timetableHelper';
import { getSalleModel } from '../../square/models/salle.model';
import { IMainPlanningModelType, ISessionModelType, TimetableModelType } from '../types/session.service.types';
import { ClasseModelType } from '../types/classe.service.types';

export class SessionService<T extends string> {
 
  private readonly sessionModel: Model<ISessionModelType<T>>;
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly timetableModel: Model<TimetableModelType<T>>;
  private readonly mainPlanningModel: Model<IMainPlanningModelType<T>>;

  private readonly scholarityConfigType: T;

  constructor({
    SessionModel,
    scholarityConfigType,
    ClasseModel,
    TimetableModel,
    MainPlanningModel,
  }: {
    SessionModel: Model<ISessionModelType<T>>;
    ClasseModel: Model<ClasseModelType<T>>;
    TimetableModel: Model<TimetableModelType<T>>;
    MainPlanningModel: Model<IMainPlanningModelType<T>>;

    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.sessionModel = SessionModel;
    this.classeModel = ClasseModel ;
    this.timetableModel=TimetableModel;
    this.mainPlanningModel= MainPlanningModel;
    }


  async getMainPlanningByConfigId(req: Request, res: Response): Promise<Response> {
    const { configId } = req.params;

    try {
      const mainPlanning = await this.mainPlanningModel.find({
        ScholarityConfigId: configId,
      })
        .populate({
          path: 'TimeTables',
          populate: [
            { path: 'config' },
            { path: 'class', select: 'name' },
          ],
        })
        .populate({
          path: 'revious',
          populate: {
            path: 'userId',
            select: '_id',
          },
          select: 'rate userId',
        });

      return res.status(200).json(mainPlanning);
    } catch (error: any) {
      console.error('Error fetching main planning:', error);
      return res.status(500).json({
        message: `Error fetching timetable configurations: ${error.message}`,
      });
    }
  }
  async getEmploiByMainPlannigID(req: Request, res: Response): Promise<Response> {
    const { PlannigId } = req.params
  
    try {
      const mainPlannig = await this.mainPlanningModel.findById(PlannigId).populate({
        path: "TimeTables",
        populate: {
          path: "class",
        },
      })
      return res.status(200).json(mainPlannig)
    } catch (error: any) {
        console.error('Error fetching main planning:', error);
        return res.status(500).json({
          message: `Error fetching timetable configurations: ${error.message}`,
        });
      }
  }
  async getByTimetable(req: Request, res: Response): Promise<any> {
    try {
      const { timetable, mainPlaning } = req.query;
  
      const resultTimetable = await this.timetableModel.find({
        _id: timetable,
        mainPlaning: mainPlaning,
      });
  
      console.log("resultTimetable", resultTimetable);
  
      if (resultTimetable.length === 1) {
        const session = await this.sessionModel
          .find({ timetable: resultTimetable[0]._id }) // use _id directly
          .populate("subject subjectType instructor class room")
          .populate({
            path: "timetable",
            populate: { path: "config" },
          })
          .populate({
            path: "subjectType",
            populate: { path: "subject" },
          });
  
        console.log("session", session);
        return res.json(session);
      } else if (resultTimetable.length > 1) {
        return res
          .status(400)
          .json({ message: "Multiple timetables were found" });
      } else {
        return res.status(400).json({ message: "Timetable not found" });
      }
    } catch (error) {
      console.error("Error in getByTimetable:", error);
      return res.status(500).json({ message: "Server error", error });
    }
  }

  async deleteMainPlannig(req: Request, res: Response): Promise<any> {

    const { mainPlannigId } = req.params;
  
    try {
      // Step 1: Find the MainPlannig to delete
      const mainPlannig = await this.mainPlanningModel.findById(mainPlannigId);
  
      if (!mainPlannig) {
        return res.status(404).json({ error: "MainPlannig not found." });
      }
  
      const timetableIds = mainPlannig.TimeTables;
  
      await this.sessionModel.deleteMany({ timetable: { $in: timetableIds } });
  
      await this.timetableModel.deleteMany({ _id: { $in: timetableIds } });
  
      await this.mainPlanningModel.findByIdAndDelete(mainPlannigId);
  
      return res.json({ message: "MainPlannig and related Timetables and Sessions deleted successfully." });
    } catch (error) {
      console.error("Error deleting MainPlannig and related data:", error);
      return res.status(500).json({ error: "Failed to delete MainPlannig and related data." });
    }
  };
  async updateTimetableDatesByMainPlanning(req: Request, res: Response): Promise<any> {

    const { mainPlanningId } = req.params;
    const { DateDebut, DateFin } = req.body;
  
    try {
      // Check if MainPlannig exists
      const mainPlanning = await this.mainPlanningModel.findById(mainPlanningId);
      if (!mainPlanning) {
        return res.status(404).json({ error: "MainPlannig not found" });
      }
  
      // Update DateDebut and DateFin for all associated Timetables
      await this.timetableModel.updateMany(
        { mainPlaning: mainPlanningId },
        {
          ...(DateDebut && { DateDebut }),
          ...(DateFin && { DateFin }),
        }
      );
  
      // Fetch updated Timetables  nto return them in the response
      const updatedTimetables = await this.timetableModel.find({ mainPlaning: mainPlanningId });
  
      return res.json({
        message: "Timetables updated successfully",
        updatedTimetables,
      });
    } catch (error) {
      console.error("Error updating timetables:", error);
      return res.status(500).json({ error: "Failed to update timetables" });
    }
  };

  async updateValidate(req: Request, res: Response): Promise<any> {

    const { id } = req.params; 
    const { validate } = req.body; 
  
    try {
      const currentMainPlannig = await this.mainPlanningModel.findById(id);
  
      if (!currentMainPlannig) {
        return res.status(404).json({ message: 'MainPlannig not found.' });
      }
  
      if (validate === true) {
        const existingValidated = await this.mainPlanningModel.findOne({
          config: currentMainPlannig.config,
          validate: true,
        });
  
        if (existingValidated && existingValidated._id.toString() !== id) {
          await this.mainPlanningModel.findByIdAndUpdate(existingValidated._id, { validate: false });
        }
      }
  
      const updatedMainPlannig = await this.mainPlanningModel.findByIdAndUpdate(
        id,
        { validate },
        { new: true }
      );
  
      res.json({ message: 'Validate field updated successfully.', mainPlannig: updatedMainPlannig });
    } catch (error) {
      console.error('Error updating validate field:', error);
      res.status(500).json({ message: 'Error updating validate field.', error });
    }
  };
  async createOrUpdate(req: Request, res: Response): Promise<any> {
    const { timetable } = req.body;
    try {
      let session;
      let savedSession;
  
      console.log(req.body);
  
      const planing = await this.timetableModel.findById(timetable);
      if (!planing) return res.status(404).json({ message: "Planing not found" });
  
      if (req.query.id) {
        session = await this.sessionModel.findById(req.query.id);
        if (!session) return res.status(404).json({ message: "Session not found" });
  
        session.set(req.body);
        await session.save();
  
        if (!(await checkSessionAvailability(res, session))) {
          return;
        }
      } else {
        const newSession = new this.sessionModel(req.body);
        savedSession = await newSession.save();
  
        // Push session ID to the timetable
        (planing.sessions as any ).push(savedSession._id);
        await planing.save();
  
        if (!(await checkSessionAvailability(res, savedSession))) {
          await savedSession.deleteOne(); // Rollback
          return;
        }
  
        const ROOOM = await getSalleModel("lycee").findById(req.body.room);
        console.log("Room info:", ROOOM);
      }
  
      const populatedSession = await this.sessionModel.populate(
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
  }

  async deleteSession(req: Request, res: Response): Promise<any> {
    try {
      const session = await this.sessionModel.findByIdAndDelete(req.params.id);
  
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
  
      res.json({ message: "Session deleted successfully", data: session });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ message: "Error deleting session", error });
    }
  }
  async getPlaningActuelByStudent(req: Request, res: Response): Promise<any> {

      try {
        const { studentId } = req.params;
        const { mainplannig } = req.query;
    
        if (!mongoose.Types.ObjectId.isValid(studentId) || !mainplannig) {
          res.status(400).json({ message: "Invalid studentId or missing mainplannig" });
          return;
        }
    
        // Step 1: Find all classes where this student belongs
        const classes = await this.classeModel.find({ students: studentId });
    
        if (!classes || classes.length === 0) {
          res.status(404).json({ message: "Aucune classe trouvée pour cet étudiant." });
          return;
        }
    
        const classIds = classes.map((cls) => cls._id);
    
        // Step 2: Find all timetables matching these classes and the main planning
        const timetables = await this.timetableModel.find({
          class: { $in: classIds },
          mainPlaning: new mongoose.Types.ObjectId(mainplannig as string),
        });
    
        if (!timetables || timetables.length === 0) {
          res.status(404).json({ message: "Aucun planning trouvé pour cet étudiant." });
          return;
        }
    
        const timetableIds = timetables.map((t) => t._id);
    
        // Step 3: Find sessions for those timetables
        const sessions = await this.sessionModel.find({ timetable: { $in: timetableIds } })
          .populate("subject subjectType instructor class room")
          .populate({
            path: "subjectType",
            populate: { path: "subject" },
          })
          .populate({
            path: "timetable",
            populate: [
              { path: "config" },
              { path: "class", select: "name" },
            ],
          });
    
        // Optional: filter out sessions with missing timetable
        const filteredSessions = sessions.filter((session) => session.timetable);
    
        res.json({ filteredSessions });
    
      } catch (error) {
        console.error("Error fetching planning:", error);
        res.status(500).json({ message: "Erreur serveur", error });
      }
    };
    async getPlaningActuelByInstructorID(req: Request, res: Response): Promise<any> {
      try {
        const { instructor } = req.params;
    
        // Get the current main planning
        const mainPlannig = await this.mainPlanningModel.findOne({ validate: true });
        if (!mainPlannig) {
          return res.status(404).json({ message: "No validated planning found." });
        }
    
        // Get all sessions for this instructor
        const sessions = await this.sessionModel.find({ instructor })
          .populate("subject subjectType instructor class room")
          .populate({
            path: "subjectType",
            populate: { path: "subject" },
          })
          .populate({
            path: "timetable",
            populate: { path: "config" },
          });
    
        // Filter sessions that belong to the current validated planning and haven't finished
        const filteredSessions = sessions.filter(session => {
          const timetable = session.timetable as any; // or as Timetable if you have the interface
          return (
            timetable &&
            timetable.DateFin >= new Date() &&
            timetable.mainPlaning?.toString() === mainPlannig?._id.toString()
          );
        });
    
        return res.json({
          mainPlannig,
          timetables: mainPlannig.TimeTables,
          sessions: filteredSessions,
        });
    
      } catch (error) {
        console.error("Error fetching sessions for instructor:", error);
        return res.status(500).json({
          message: "An error occurred while fetching sessions.",
          error,
        });
      }
    };async getByInstructor(req: Request, res: Response): Promise<any> {
      try {
        const { instructor, mainPlaning } = req.query;
    
     
        // Fetch all sessions for the given instructor
        const sessions = await this.sessionModel
          .find({ instructor })
          .populate("subject subjectType instructor class room timetable")
          .populate({
            path: "timetable",
            populate: {
              path: "config",
            },
          })
          .populate({
            path: "subjectType",
            populate: { path: "subject" },
          });
    
        const mainPlaningId = new mongoose.Types.ObjectId(mainPlaning as string);
    
        // Filter sessions by valid date and matching mainPlaning
        const filteredSessions = sessions.filter((session) => {
          const timetable = session.timetable as any; // You can type this better if you have interfaces
    
          return (
            timetable &&
            new Date(timetable.DateFin) >= new Date() &&
            timetable.mainPlaning?.toString() === mainPlaningId.toString()
          );
        });
    
        if (filteredSessions.length > 0) {
          return res.json(filteredSessions);
        } else {
          return res.status(404).json({ message: "No valid sessions found for this instructor" });
        }
      } catch (error) {
        console.error("Error fetching sessions by instructor:", error);
        return res.status(500).json({ message: "Server error", error });
      }
    }
    
    
    
  
}


export default SessionService;
