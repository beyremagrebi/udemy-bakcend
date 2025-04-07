import { Request, Response } from "express";
import TimetableConfigService from "../../../services/timetable/timetableconfig.service";
import TimetableConfigLycee from "../../models/timetable.config.model";

// Initialize TimetableConfigService for "lycee"
const timetableConfigService = new TimetableConfigService({
  TimetableConfigModel: TimetableConfigLycee,
  scholarityConfigType: "lycee",
});

// Create a new timetable config
export const createTimetableConfiglycee = async (req: Request, res: Response) => {
  return await timetableConfigService.createTimetableConfig(req, res);
};

// Get timetable config by facility
export const getByFacilitylycee = async (req: Request, res: Response) => {
  return await timetableConfigService.getByFacility(req, res);
};

// Get timetable config by ID
export const getByIdlycee = async (req: Request, res: Response) => {
  return await timetableConfigService.getById(req, res);
};

// Update a timetable config
export const updateTimetableConfiglycee = async (req: Request, res: Response) => {
  return await timetableConfigService.updateTimetableConfig(req, res);
};

// Delete a timetable config by ID
export const deleteTimetableConfiglycee = async (req: Request, res: Response) => {
  return await timetableConfigService.deleteTimetableConfig(req, res);
};

// Delete all timetable configs
export const deleteAllTimetableConfigslycee = async (req: Request, res: Response) => {
  return await timetableConfigService.deleteAllTimetableConfigs(req, res);
};
