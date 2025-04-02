import { Model, Types } from 'mongoose';
import TimetableConfig from '../../lycee/models/timetable.config.model';
import { ITimetableConfigModelType } from '../types/timetableconfig.service.types';0
import { Request, Response } from 'express';
import { ErrorResponse, SuccessResponse } from '../../helper/response.message';
import mongoose from 'mongoose';
import { ITimetableConfig } from '../../lycee/types/timetable.config.interface';
class TimetableConfigService {
  private timetableConfigModel: Model<ITimetableConfigModelType<'lycee'>>;

  constructor() {
    this.timetableConfigModel = TimetableConfig;
  }

  // Create a new timetable configuration
  async createTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
        const timetable: ITimetableConfig = req.body; 
        if (!timetable?.ScholarityConfigId) {
        return res.status(400).json(new ErrorResponse('Facility is required'));
      }
      const existing = await TimetableConfig.findOne({ name: timetable.name });
      if (existing) {
        return res.status(400).json(new ErrorResponse("Ce nom existe déjà"));
      }


      // Validate morning and afternoon time constraints
      if (timetable.morning?.endTime && timetable.afternoon?.startTime) {
        if (timetable.afternoon.startTime !== timetable.morning.endTime) {
          return res.status(400).json(new ErrorResponse("L'heure de début de l'après-midi doit être égale à l'heure de fin du matin."));
        }
      }

      // Validate afternoon end time is after start time
      if (timetable.afternoon?.startTime && timetable.afternoon?.endTime) {
        if (timetable.afternoon.endTime <= timetable.afternoon.startTime) {
          return res.status(400).json(new ErrorResponse("L'heure de fin de l'après-midi doit être après l'heure de début."));
        }
      }

      // Verify the last pause ends before the end of the afternoon
      if (timetable.pauseList && timetable.pauseList.length > 0 && timetable.afternoon?.endTime) {
        let lastPause = timetable.pauseList[timetable.pauseList.length - 1];
        if (lastPause.end >= timetable.afternoon.endTime) {
          return res.status(400).json(new ErrorResponse("L'heure de fin de la dernière pause doit être inférieure à l'heure de fin de l'après-midi."));
        }
      }
      

      // Check for duplicate pauses
      let pauseSet = new Set();
      for (let pause of timetable.pauseList || []) {
        let key = `${pause.start}-${pause.end}`;
        if (pauseSet.has(key)) {
          return res.status(400).json(new ErrorResponse("Les pauses en double ne sont pas autorisées."));
        }
        pauseSet.add(key);
      }

      // Check if a config with the same name already exists
   
      // Proceed with creating the new timetable configuration
      const timetableConfig = await this.timetableConfigModel.create(timetable);

      return res.status(200).json(new SuccessResponse(timetableConfig));
    } catch (error: any) {
      return res.status(500).json(new ErrorResponse(`Error creating timetable configuration: ${error.message}`));
    }
  }

  // Get timetable configuration by Facility (ScholarityConfigId)
  async getByFacility(req: Request, res: Response): Promise<any> {
    try {
      const facilityId = req.params.facilityId;
      const timetableConfigs = await TimetableConfig.find({ ScholarityConfigId: facilityId });

      if (!timetableConfigs) {
        return res.status(404).json({ message: 'No timetable configurations found for this facility' });
      }

      return res.status(200).json(timetableConfigs);
    } catch (error: any) {
      return res.status(500).json({ message: `Error fetching timetable configurations: ${error.message}` });
    }
  }

  // Get timetable configuration by ID
  async getById(req: Request, res: Response): Promise<any> {
    try {
      const {id} = req.query ;
  
      const timetableConfig = await this.timetableConfigModel.findById(id);
    //   const timetableConfig = await this.timetableConfigModel.findById(id);

      if (!timetableConfig) {
        return res.status(404).json({ message: 'Timetable configuration not found' });
      }

      return res.status(200).json(timetableConfig);
    } catch (error: any) {
      return res.status(500).json({ message: `Error fetching timetable configuration by ID: ${error.message}` });
    }
  }

  // Update a timetable configuration by ID
  async updateTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
      const id = req.query;
      const timetable :ITimetableConfig = req.body;
   
      const config = await TimetableConfig.findById(id);
      if (!config) {
        return res.status(404).json({ message: "Timetable configuration not found" });
      }
      const existing = await TimetableConfig.findOne({ 
        name: timetable.name, 
        _id: { $ne: id } // Exclut l'ID actuel de la recherche
      });
      if (existing) {
        return res.status(400).json(new ErrorResponse("Ce nom existe déjà"));
      }


      // Validate morning and afternoon time constraints
      if (timetable.morning?.endTime && timetable.afternoon?.startTime) {
        if (timetable.afternoon.startTime !== timetable.morning.endTime) {
          return res.status(400).json(new ErrorResponse("L'heure de début de l'après-midi doit être égale à l'heure de fin du matin."));
        }
      }

      // Validate afternoon end time is after start time
      if (timetable.afternoon?.startTime && timetable.afternoon?.endTime) {
        if (timetable.afternoon.endTime <= timetable.afternoon.startTime) {
          return res.status(400).json(new ErrorResponse("L'heure de fin de l'après-midi doit être après l'heure de début."));
        }
      }

      // Verify the last pause ends before the end of the afternoon
      if (timetable.pauseList && timetable.pauseList.length > 0 && timetable.afternoon?.endTime) {
        let lastPause = timetable.pauseList[timetable.pauseList.length - 1];
        if (lastPause.end >= timetable.afternoon.endTime) {
          return res.status(400).json(new ErrorResponse("L'heure de fin de la dernière pause doit être inférieure à l'heure de fin de l'après-midi."));
        }
      }
      

      // Check for duplicate pauses
      let pauseSet = new Set();
      for (let pause of timetable.pauseList || []) {
        let key = `${pause.start}-${pause.end}`;
        if (pauseSet.has(key)) {
          return res.status(400).json(new ErrorResponse("Les pauses en double ne sont pas autorisées."));
        }
        pauseSet.add(key);
      }
      const updatedConfig = await this.timetableConfigModel.findByIdAndUpdate(id, timetable, { new: true });

      if (!updatedConfig) {
        return res.status(404).json({ message: 'Timetable configuration not found' });
      }

      return res.status(200).json(updatedConfig);
    } catch (error: any) {
      return res.status(500).json({ message: `Error updating timetable configuration: ${error.message}` });
    }
  }
       // Delete a timetable configuration by ID
  async deleteTimetableConfig(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id;

      const deletedConfig = await this.timetableConfigModel.findByIdAndDelete(id);

      if (!deletedConfig) {
        return res.status(404).json({ message: 'Timetable configuration not found' });
      }

      return res.status(200).json({ message: 'Timetable configuration deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ message: `Error deleting timetable configuration: ${error.message}` });
    }
  }

  // Delete all timetable configurations by ScholarityConfigId
  async deleteAllTimetableConfigs(req: Request, res: Response): Promise<any> {
    try {
      const scholarityConfigId = req.params.scholarityConfigId;

      const deletedConfigs = await this.timetableConfigModel.deleteMany({ ScholarityConfigId: scholarityConfigId });

      if (deletedConfigs.deletedCount === 0) {
        return res.status(404).json({ message: 'No timetable configurations found for the given ScholarityConfigId' });
      }

      return res.status(200).json({ message: 'All timetable configurations deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ message: `Error deleting timetable configurations: ${error.message}` });
    }
  }
}

export default new TimetableConfigService();
