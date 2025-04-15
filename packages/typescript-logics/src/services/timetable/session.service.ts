import mongoose, { Model } from 'mongoose';
import { Request, Response } from 'express';
import { TimetableConfigGlolbal } from '../../types/timetableConfig';
import { ITimetableConfigModelType } from '../types/timetableconfig.service.types';
import { ISessionModelType } from '../types/session.service.types';
import { MainPlanningModel } from '../../lycee/models/mainplanning.model';
import { ParamsDictionary } from 'express-serve-static-core';
import { ParsedQs } from 'qs';
import { TimetableModel } from '../../lycee/models/timetable.model';
import { SessionModelLycee } from '../../lycee/models/session.model';
import { checkSessionAvailability } from '../../lycee/controllers/Helper/timetableHelper';
import { getSalleModel } from '../../square/models/salle.model';

interface Params {
  configId: string;
}

export class SessionService<T extends string> {
 
  private readonly sessionModel: Model<ISessionModelType<T>>;
  private readonly scholarityConfigType: T;

  constructor({
    SessionModel,
    scholarityConfigType,
  }: {
    SessionModel: Model<ISessionModelType<T>>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.sessionModel = SessionModel;
  }


  async getMainPlanningByConfigId(req: Request, res: Response): Promise<Response> {
    const { configId } = req.params;

    try {
      const mainPlanning = await MainPlanningModel.find({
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
      const mainPlannig = await MainPlanningModel.findById(PlannigId).populate({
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
  
      const resultTimetable = await TimetableModel.find({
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
      const mainPlannig = await MainPlanningModel.findById(mainPlannigId);
  
      if (!mainPlannig) {
        return res.status(404).json({ error: "MainPlannig not found." });
      }
  
      const timetableIds = mainPlannig.TimeTables;
  
      await this.sessionModel.deleteMany({ timetable: { $in: timetableIds } });
  
      await TimetableModel.deleteMany({ _id: { $in: timetableIds } });
  
      await MainPlanningModel.findByIdAndDelete(mainPlannigId);
  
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
      const mainPlanning = await MainPlanningModel.findById(mainPlanningId);
      if (!mainPlanning) {
        return res.status(404).json({ error: "MainPlannig not found" });
      }
  
      // Update DateDebut and DateFin for all associated Timetables
      await TimetableModel.updateMany(
        { mainPlaning: mainPlanningId },
        {
          ...(DateDebut && { DateDebut }),
          ...(DateFin && { DateFin }),
        }
      );
  
      // Fetch updated Timetables to return them in the response
      const updatedTimetables = await TimetableModel.find({ mainPlaning: mainPlanningId });
  
      return res.json({
        message: "Timetables updated successfully",
        updatedTimetables,
      });
    } catch (error) {
      console.error("Error updating timetables:", error);
      return res.status(500).json({ error: "Failed to update timetables" });
    }
  };
  async getValidatedMainPlannigs(req: Request, res: Response): Promise<any> {

    const { scholarityConfigId } = req.params; 
  
    try {
      const validatedMainPlannigs = await MainPlanningModel.find({ 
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
  async updateValidate(req: Request, res: Response): Promise<any> {

    const { id } = req.params; 
    const { validate } = req.body; 
  
    try {
      const currentMainPlannig = await MainPlanningModel.findById(id);
  
      if (!currentMainPlannig) {
        return res.status(404).json({ message: 'MainPlannig not found.' });
      }
  
      if (validate === true) {
        const existingValidated = await MainPlanningModel.findOne({
          config: currentMainPlannig.config,
          validate: true,
        });
  
        if (existingValidated && existingValidated._id.toString() !== id) {
          await MainPlanningModel.findByIdAndUpdate(existingValidated._id, { validate: false });
        }
      }
  
      const updatedMainPlannig = await MainPlanningModel.findByIdAndUpdate(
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
  
      const planing = await TimetableModel.findById(timetable);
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
  
  
}


export default SessionService;
