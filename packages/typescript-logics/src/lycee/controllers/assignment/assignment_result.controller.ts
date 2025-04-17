import { Request, Response } from "express";
import mongoose, { Model } from "mongoose";
import { ResultAssignmentService } from "../../../services/assignment/resultAssignment.service";
import AssignmentResultLycee from "../../models/assignments/assignment_result";
import AssignmentResponseLycee from "../../models/assignments/assignments_response";
import { AssignmentResultModelType } from "../../../services/types/assigmnment/assignment_result.service.types";
import { AssignmentResponceModelType } from "../../../services/types/assigmnment/assignment_responce.service.types";

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */

const assignmentResultService = new ResultAssignmentService<"lycee">({
  resultModel: AssignmentResultLycee as unknown as Model<AssignmentResultModelType<"lycee">>,
  responseAssignmentModel: AssignmentResponseLycee as Model<AssignmentResponceModelType<"lycee">>,
  scholarityConfigType: "lycee"
});

export const addResultForAssignment = async (req: Request, res: Response) => {
  return await assignmentResultService.addResultForAssignment(req, res);
};

export const getResultForAssignment = async (req: Request, res: Response) => {
  return await assignmentResultService.getResultsByStudent(req, res);
};
