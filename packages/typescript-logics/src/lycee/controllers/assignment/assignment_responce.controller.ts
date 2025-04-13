import { Request, Response } from "express";
import { ResponseAssignmentService } from "../../../services/assignment/responseAssignement.service";
import  AssignmentLycee  from "../../models/assignments/assignment";
import  AssignmentResponseLycee  from "../../models/assignments/assignments_response";

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
const responseAssignmentService = new ResponseAssignmentService({
  assignmentModel: AssignmentLycee,
  responseAssignmentModel: AssignmentResponseLycee,
  scholarityConfigType: "lycee" // Add the scholarityConfigType parameter
});

export const addResponseAssignment = async (req: Request, res: Response) => {
  return await responseAssignmentService.addResponseAssignment(req, res);
};

export const getResponseAssignment = async (req: Request, res: Response) => {
  return await responseAssignmentService.getResponseAssignment(req, res);
};

export const getAllResponsesByAssignment = async (req: Request, res: Response) => {
  return await responseAssignmentService.getAllResponsesByAssignment(req, res);
};

export const deleteResponse = async (req: Request, res: Response) => {
  return await responseAssignmentService.deleteResponse(req, res);
};
