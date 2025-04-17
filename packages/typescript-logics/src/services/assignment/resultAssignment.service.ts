/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */


import { Request, Response } from "express";
import mongoose, { Model, Types } from "mongoose";
import { AssignmentResultModelType } from "../../services/types/assigmnment/assignment_result.service.types";
import { AssignmentResponceModelType, ScholarityConfigModelType } from "../../services/types/assigmnment/assignment_responce.service.types";
import { IAssignmentResponse } from "../../types/forms/assignments/assignments_response.interface";

export class ResultAssignmentService<T extends string = string>  {
  private readonly resultModel: Model<AssignmentResultModelType<T>>;
  private readonly responseAssignmentModel: Model<AssignmentResponceModelType<T>>;
  private readonly scholarityConfigType: T;

  constructor({
    resultModel,
    responseAssignmentModel,
    scholarityConfigType,
  }: {
    resultModel: Model<AssignmentResultModelType<T>>;
    responseAssignmentModel: Model<AssignmentResponceModelType<T>>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.resultModel = resultModel;
    this.responseAssignmentModel = responseAssignmentModel;
  }

  public async addResultForAssignment(req: Request, res: Response): Promise<Response> {
    try {
      const { responseId } = req.params;
      const { note, feedback, instructorId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(responseId)) {
        return res.status(400).json({ error: "Invalid assignment response ID format" });
      }

      if (!mongoose.Types.ObjectId.isValid(instructorId)) {
        return res.status(400).json({ error: "Invalid Instructor ID format" });
      }

      const assignmentResponse = await this.responseAssignmentModel.findById(responseId).lean<IAssignmentResponse & { _id: Types.ObjectId }>();
      if (!assignmentResponse) {
        return res.status(404).json({ error: "Assignment response not found" });
      }

      let result;
      if (assignmentResponse.result) {
        result = await this.resultModel.findByIdAndUpdate(
          assignmentResponse.result,
          {
            instructor: instructorId,
            note: note,
            feedback: feedback,
          },
          { new: true }
        );
      } else {
        result = await this.resultModel.create({
          response: assignmentResponse._id,
          student: assignmentResponse.student,
          instructor: instructorId,
          note: note,
          feedback: feedback,
        });

        // Update the response with the new result
        await this.responseAssignmentModel.findByIdAndUpdate(
          responseId,
          { result: result._id.toString() },
          { new: true }
        );
      }

      return res.status(200).send(result);
    } catch (err) {
      console.error("Error while adding result for assignment:", err);
      return res.status(500).json({ error: "Internal Server Error", message: (err as Error).message });
    }
  }
  public async getResultsByStudent(req: Request, res: Response): Promise<Response> {
    try {
      const { studentId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({ error: "Invalid student ID format" });
      }

      const results = await this.resultModel
        .find({ student: studentId })
        .populate({
          path: "response",
          select: "assignment",
          populate: {
            path: "assignment",
            model: "Assignment",
            select: "subject assignmentType",
            populate: {
              path: "subject",
              model: "Subject",
              select: "name",
            },
          },
        });

      return res.status(200).send(results);
    } catch (err) {
      console.error("Error fetching results by student:", err);
      return res.status(500).json({ error: "Internal Server Error", message: (err as Error).message });
    }
  }
}
