import { Request, Response } from "express";
import { AssignmentService } from "../../../services/assignment/assignment.service";
import  AssignmentLycee  from "../../models/assignments/assignment";
import { ClasseLycee } from "../../models/classe.model";

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
const assignmentService = new AssignmentService({
  assignmentModel: AssignmentLycee,
 classeModel: ClasseLycee,
 
  scholarityConfigType: "lycee"
});

export const getAllAssignmentByClass = async (req: Request, res: Response) => {
  return await assignmentService.getAllAssignmentByClass(req, res);
};
export const addNewAssignmentsToClass = async (req: Request, res: Response) => {
  return await assignmentService.addNewAssignmentsToClass(req, res);
};
export const updateAssignment = async (req: Request, res: Response) => {
  return await assignmentService.updateAssignment(req, res);
};
export const deleteAssignment = async (req: Request, res: Response) => {
  return await assignmentService.deleteAssignment(req, res);
};
