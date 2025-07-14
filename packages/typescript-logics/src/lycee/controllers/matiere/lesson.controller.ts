import { Request, Response } from 'express';
import { LyceeConfig } from 'square/global/models/ScholarityConfig';
import { LessonService } from '../../../services/matiere/lesson.service';
import { ClasseLycee } from '../../models/classe.model';
import { LessonLycee } from '../../models/lesson.model';

const lessonService = new LessonService({
  lessonModel: LessonLycee,
  classeModel: ClasseLycee,
  scholarityConfigModel: LyceeConfig,
  scholarityConfigType: 'lycee',
});

export const getLessonsBySubjectTypePagination = async (
  req: Request,
  res: Response,
) => {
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
export const getAllLessonsBySharedSubjectIdLycee = async (req: Request, res: Response) => {
  return await lessonService.getAllLessonsBySharedSubjectId(req, res);
};
export const getLessonByClass = async (req: Request, res: Response) => {
  return await lessonService.getLessonByClass(req, res);
};
export const getAllStudyMaterialBySubject = async (req: Request, res: Response) => {
  return await lessonService.getAllStudyMaterialBySubject(req, res);
};
