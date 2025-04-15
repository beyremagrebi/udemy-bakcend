import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import {SessionModelLycee } from "../../models/session.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelLycee,
  scholarityConfigType: "lycee",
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
  








