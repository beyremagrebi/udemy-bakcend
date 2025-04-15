import { Request, Response } from "express";
import SessionService from "../../../services/timetable/session.service";
import {SessionModelLycee } from "../../models/session.model";

// Initialize TimetableConfigService for "lycee"
const sessionService = new SessionService({
  SessionModel: SessionModelLycee,
  scholarityConfigType: "lycee",
});

// Create a new timetable config
export const getMainPlanningByConfigIdD = async (req: Request, res: Response) => {
  return await sessionService.getMainPlanningByConfigId(req, res);
};

