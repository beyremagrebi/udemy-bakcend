import { Request, Response } from "express";
import { Model } from "mongoose";
import { ResultAssignmentService } from "../../../services/assignment/resultAssignment.service";
import AssignmentResultCollege from "../../models/assignments/assignment_result";
import AssignmentResponseCollege from "../../models/assignments/assignments_response";
import { AssignmentResultModelType } from "../../../services/types/assigmnment/assignment_result.service.types";
import { AssignmentResponceModelType } from "../../../services/types/assigmnment/assignment_responce.service.types";

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */

// Create a type-safe configuration object
const serviceConfig = {
  resultModel: AssignmentResultCollege as unknown as Model<AssignmentResultModelType<"college">>,
  responseAssignmentModel: AssignmentResponseCollege as unknown as Model<AssignmentResponceModelType<"college">>,
  scholarityConfigType: "college" as const
};

const assignmentResultService = new ResultAssignmentService<"college">(serviceConfig);

export const addResultForAssignment = async (req: Request, res: Response) => {
  return await assignmentResultService.addResultForAssignment(req, res);
};

export const getResultForAssignment = async (req: Request, res: Response) => {
  return await assignmentResultService.getResultsByStudent(req, res);
};
