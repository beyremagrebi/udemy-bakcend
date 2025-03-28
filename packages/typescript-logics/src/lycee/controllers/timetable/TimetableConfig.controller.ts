import { Request, Response } from "express";
import timetableconfigService from "../../../services/timetable/timetableconfig.service";

// Initialize the TimetableConfigService
const timetableConfigService = timetableconfigService;

export const createTimetableConfig = async (req: Request, res: Response) => {
  return await timetableConfigService.createTimetableConfig(req, res);
};

export const getByFacility = async (req: Request, res: Response) => {
  return await timetableConfigService.getByFacility(req, res);
}; 

export const getById = async (req: Request, res: Response) => {
  return await timetableConfigService.getById(req, res);
};

export const updateTimetableConfig = async (req: Request, res: Response) => {
  return await timetableConfigService.updateTimetableConfig(req, res);
};

export const deleteTimetableConfig = async (req: Request, res: Response) => {
  return await timetableConfigService.deleteTimetableConfig(req, res);
};

export const deleteAllTimetableConfigs = async (req: Request, res: Response) => {
  return await timetableConfigService.deleteAllTimetableConfigs(req, res);
};
