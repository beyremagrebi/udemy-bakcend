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
    const { timetable, mainPlaning } = req.query
  


    const resultTimetable = await TimetableModel.find({ _id: timetable, mainPlaning: mainPlaning })
           console.log("resultTimetable",resultTimetable)
    if (resultTimetable.length === 1) {
        this.sessionModel.find({ timetable: resultTimetable[0] }).populate("subject subjectType instructor class room")
        .populate({
          path: "timetable",
          populate: {
            path: "config",
          },
        })
        .populate({
          path: "subjectType",
          populate: {
            path: "subject",
          },
        })
        .then(function (session) {
          res.json(session)
        })
        .catch(function (error) {
          console.log(error)
          return res.status(400).json(error)
        })
    } else if (resultTimetable.length > 1) {
      return res.status(400).json({ message: "Multiple timetables were found" })
    } else {
      return res.status(400).json({ message: "Timetable not found" })
    }
  }
}

export default SessionService;
