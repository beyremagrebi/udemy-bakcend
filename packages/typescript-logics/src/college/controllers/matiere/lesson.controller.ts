import { Request, Response } from "express";
import { LessonService } from "../../../services/matiere/lesson.service";
import { ClasseCollege } from "../../models/classe.model";
import { CollegeConfig } from "square/global/models/ScholarityConfig";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
const lessonService = new LessonService({
  classeModel: ClasseCollege,
  scholarityConfigModel: CollegeConfig,
  scholarityConfigType: "college",
});

export const getLessonsBySubjectTypePagination = async (req: Request, res: Response) => {
  return await lessonService.getLessonsBySubjectTypePagination(req, res);
};

export const createLesson = async (req: Request, res: Response) => {
  return await lessonService.createLesson(req, res);
};
export const updateLesson = async (req: Request, res: Response) => {
  return await lessonService.updateLesson(req, res);
};
export const deleteLesson = async (req: Request, res: Response) => {
  return await lessonService.deleteLesson(req, res);
};
export const lockUnlockLesson = async (req: Request, res: Response) => {
  return await lessonService.lockUnlockLesson(req, res);
};
export const deleteFilesOfLesson = async (req: Request, res: Response) => {
  return await lessonService.deleteFilesOfLesson(req, res);
};
export const updateStudyMaterial = async (req: Request, res: Response) => {
  return await lessonService.updateStudyMaterial(req, res);
};
