import { Request, Response } from 'express';
import { CollegeConfig } from 'square/global/models/ScholarityConfig';
import ClasseService from '../../../services/plans-detude/classe.service';
import { PaginationAndUserRequest } from '../../../types/pagination';
import { ClasseCollege } from '../../models/classe.model';

const classeService = new ClasseService({
  classeModel: ClasseCollege,
  scholarityConfigModel: CollegeConfig,
  scholarityConfigType: 'college',
});

export const addClasse = async (req: Request, res: Response) => {
  return await classeService.createClasse(req, res);
};

export const getAllClasses = async (req: Request, res: Response) => {
  return await classeService.getClasses(req, res);
};

export const getAllClassesPagination = async (req: Request, res: Response) => {
  return await classeService.getAllClassesPagination(req, res);
};

export const getOneClasse = async (req: Request, res: Response) => {
  return await classeService.getClasseById(req, res);
};

export const updateClasse = async (req: Request, res: Response) => {
  return await classeService.updateClasse(req, res);
};

export const deleteClasse = async (req: Request, res: Response) => {
  return await classeService.deleteClasse(req, res);
};

export const getClassesByRolePagination = async (
  req: PaginationAndUserRequest,
  res: Response,
) => {
  return await classeService.getClassesByRolePagination(req, res);
};
export const getClassesByLevel = async (req: Request, res: Response) => {
  return await classeService.getClassesByLevel(req, res);
};

export const getStudentsByClasse = async (req: Request, res: Response) => {
  return await classeService.getStudentsByClasse(req, res);
};
export const getUsersByClasseId = async (req: Request, res: Response) => {
  return await classeService.getUsersByClasseId(req, res);
};
export const getStudentsByClasseId = async (req: Request, res: Response) => {
  return await classeService.getStudentsByClasseId(req, res);
};
export const getSubjectTypesByClassAndInstructor = async (
  req: Request,
  res: Response,
) => {
  return await classeService.getSubjectTypesByClassAndInstructor(req, res);
};
export const getStudentsWithoutClasse = async (
  req: Request,
  res: Response,
)=> {
  return await classeService.getStudentsWithoutClasse(req, res);
}

