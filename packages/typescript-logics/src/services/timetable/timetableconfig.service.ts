import { Request, Response } from 'express';
import { Model } from 'mongoose';
import { ErrorResponse, SuccessResponse } from '../../helper/response.message';
import { TimetableConfigGlolbal } from '../../types/timetableConfig';
import { ITimetableConfigModelType } from '../types/timetableconfig.service.types';

class TimetableConfigService<T extends string> {
  private readonly timetableConfigModel: Model<ITimetableConfigModelType<T>>;
  private readonly scholarityConfigType: T;

  constructor({
    TimetableConfigModel,
    scholarityConfigType,
  }: {
    TimetableConfigModel: Model<ITimetableConfigModelType<T>>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.timetableConfigModel = TimetableConfigModel;
  }

  async createTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
      const timetable: TimetableConfigGlolbal = req.body;

      if (!timetable?.ScholarityConfigId) {
        return res.status(400).json(new ErrorResponse('Facility is required'));
      }

      const existing = await this.timetableConfigModel.findOne({
        name: timetable.name,
      });
      if (existing) {
        return res.status(400).json(new ErrorResponse('Ce nom existe déjà'));
      }

      if (timetable.morning?.endTime && timetable.afternoon?.startTime) {
        if (timetable.afternoon.startTime !== timetable.morning.endTime) {
          return res
            .status(400)
            .json(
              new ErrorResponse(
                "L'heure de début de l'après-midi doit être égale à l'heure de fin du matin.",
              ),
            );
        }
      }

      if (timetable.afternoon?.startTime && timetable.afternoon?.endTime) {
        if (timetable.afternoon.endTime <= timetable.afternoon.startTime) {
          return res
            .status(400)
            .json(
              new ErrorResponse(
                "L'heure de fin de l'après-midi doit être après l'heure de début.",
              ),
            );
        }
      }

      if (
        timetable.pauseList &&
        timetable.pauseList.length > 0 &&
        timetable.afternoon?.endTime
      ) {
        const lastPause = timetable.pauseList[timetable.pauseList.length - 1];
        if (lastPause.end >= timetable.afternoon.endTime) {
          return res
            .status(400)
            .json(
              new ErrorResponse(
                "L'heure de fin de la dernière pause doit être inférieure à l'heure de fin de l'après-midi.",
              ),
            );
        }
      }

      const pauseSet = new Set();
      for (const pause of timetable.pauseList || []) {
        const key = `${pause.start}-${pause.end}`;
        if (pauseSet.has(key)) {
          return res
            .status(400)
            .json(new ErrorResponse('Les pauses en double ne sont pas autorisées.'));
        }
        pauseSet.add(key);
      }

      const timetableConfig = await this.timetableConfigModel.create(timetable);
      return res.status(200).json(new SuccessResponse(timetableConfig));
    } catch (error: any) {
      return res
        .status(500)
        .json(
          new ErrorResponse(
            `Error creating timetable configuration: ${error.message}`,
          ),
        );
    }
  }

  async getByFacility(req: Request, res: Response): Promise<any> {
    try {
      const { isNightClasses, day, search } = req.query;
      const facilityId = req.params.facilityId;
      
      const query = this.timetableConfigModel.find({
        ScholarityConfigId: facilityId,
      });
  
      if (search) {
        query.where('name').regex(new RegExp(search as string, 'i')); // Case-insensitive search
      }
  
      if (isNightClasses === 'true' || isNightClasses === 'false') {
        query.where('isNightClasses').equals(isNightClasses === 'true');
      }
  
      if (day) {
        query.where('workingDays').elemMatch({
          day,
          $or: [
            { morning: true },
            { afternoon: true }
          ]
        });
      }
      const timetableConfigs = await query.exec();
  
      return res.status(200).json(timetableConfigs);
    } catch (error: any) {
      return res.status(500).json({
        message: `Error fetching timetable configurations: ${error.message}`,
      });
    }
  }

  async getById(req: Request, res: Response): Promise<any> {
    try {
      const { id } = req.query;
      const timetableConfig = await this.timetableConfigModel.findById(id);

      if (!timetableConfig) {
        return res
          .status(404)
          .json({ message: 'Timetable configuration not found' });
      }

      return res.status(200).json(timetableConfig);
    } catch (error: any) {
      return res.status(500).json({
        message: `Error fetching timetable configuration by ID: ${error.message}`,
      });
    }
  }

  async updateTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
      const { _id } = req.query;
      const timetable: TimetableConfigGlolbal = req.body;
      console.log('id', _id);
      const config = await this.timetableConfigModel.findById(_id);
      console.log('config', config);
      if (!config) {
        return res
          .status(404)
          .json({ message: 'Timetable configuration not found' });
      }

      const existing = await this.timetableConfigModel.findOne({
        name: timetable.name,
        _id: { $ne: _id },
      });
      if (existing) {
        return res.status(400).json(new ErrorResponse('Ce nom existe déjà'));
      }

      // same validations as in createTimetableConfig ...
      // (You can abstract the validations later into a private method if repeated)

      const updatedConfig = await this.timetableConfigModel.findByIdAndUpdate(
        _id,
        timetable,
        { new: true },
      );

      return res.status(200).json(updatedConfig);
    } catch (error: any) {
      return res.status(500).json({
        message: `Error updating timetable configuration: ${error.message}`,
      });
    }
  }

  async deleteTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id;
      const deletedConfig = await this.timetableConfigModel.findByIdAndDelete(id);

      if (!deletedConfig) {
        return res
          .status(404)
          .json({ message: 'Timetable configuration not found' });
      }

      return res
        .status(200)
        .json({ message: 'Timetable configuration deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({
        message: `Error deleting timetable configuration: ${error.message}`,
      });
    }
  }

  async deleteAllTimetableConfigs(req: Request, res: Response): Promise<any> {
    try {
      const scholarityConfigId = req.params.scholarityConfigId;
      const deletedConfigs = await this.timetableConfigModel.deleteMany({
        ScholarityConfigId: scholarityConfigId,
      });

      if (deletedConfigs.deletedCount === 0) {
        return res.status(404).json({
          message:
            'No timetable configurations found for the given ScholarityConfigId',
        });
      }

      return res
        .status(200)
        .json({ message: 'All timetable configurations deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({
        message: `Error deleting timetable configurations: ${error.message}`,
      });
    }
  }
}

export default TimetableConfigService;
