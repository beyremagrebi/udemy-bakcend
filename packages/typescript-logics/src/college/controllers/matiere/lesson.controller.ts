import { Request, Response } from "express";
import { LessonService } from "../../../services/matiere/lesson.service";

const lessonService = new LessonService();
export const getLessonsBySubjectTypePagination = async (req: Request, res: Response) => {
  return await lessonService.getLessonsBySubjectTypePagination(req, res);
}

