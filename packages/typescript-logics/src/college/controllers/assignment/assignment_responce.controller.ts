import { Request, Response } from "express";
import { ResponseAssignmentService } from "../../../services/assignment/responseAssignement.service";
import  AssignmentCollege  from "../../models/assignments/assignment";
import  AssignmentResponseCollege  from "../../models/assignments/assignments_response";
import { Model } from "mongoose";

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
const responseAssignmentService = new ResponseAssignmentService<"college">({
  assignmentModel: AssignmentCollege as unknown as Model<any>, // Type assertion
  responseAssignmentModel: AssignmentResponseCollege as unknown as Model<any>,
  scholarityConfigType: "college"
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
