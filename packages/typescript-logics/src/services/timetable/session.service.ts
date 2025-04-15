import { Model } from 'mongoose';
import { Request, Response } from 'express';
import { TimetableConfigGlolbal } from '../../types/timetableConfig';
import { ITimetableConfigModelType } from '../types/timetableconfig.service.types';
import { ISessionModelType } from '../types/session.service.types';
import { MainPlanningModel } from '../../lycee/models/mainplanning.model';
import { ParamsDictionary } from 'express-serve-static-core';
import { ParsedQs } from 'qs';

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
}

export default SessionService;
