import { Request, Response } from "express";
import { LessonService } from "../../../services/matiere/lesson.service";
import { ClasseCollege } from "../../models/classe.model";
import { CollegeConfig } from "square/global/models/ScholarityConfig";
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

