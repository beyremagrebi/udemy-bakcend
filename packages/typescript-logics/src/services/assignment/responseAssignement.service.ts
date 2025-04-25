/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */

import { Request, Response } from 'express';
import fs from 'fs';
import mongoose, { Document, Model } from 'mongoose';
import path from 'path';
import { AssignmentResponceModelType } from '../../services/types/assigmnment/assignment_responce.service.types';
import { AssignmentModelType } from '../../services/types/assigmnment/assignments.service.types';
import { UserDocument } from '../../square/models/user.model';
import { IAssignmentForm } from '../../types/forms/assignments/assignment.interface';
import { IAssignmentResponse } from '../../types/forms/assignments/assignments_response.interface';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}

// Create a type that combines IAssignmentResponse with Mongoose Document properties
type AssignmentResponseDocument = IAssignmentResponse &
  Document & {
    _id: mongoose.Types.ObjectId;
    save(): Promise<AssignmentResponseDocument>;
  };

export class ResponseAssignmentService<T extends string = string> {
  private readonly assignmentModel: Model<AssignmentModelType<T>>;
  private readonly responseAssignmentModel: Model<AssignmentResponceModelType<T>>;
  private readonly scholarityConfigType: T;

  constructor({
    assignmentModel,
    responseAssignmentModel,
    scholarityConfigType,
  }: {
    assignmentModel: Model<AssignmentModelType<T>>;
    responseAssignmentModel: Model<AssignmentResponceModelType<T>>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.assignmentModel = assignmentModel;
    this.responseAssignmentModel = responseAssignmentModel;
  }

  public async addResponseAssignment(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const { assignmentId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
        return res.status(400).json({ error: 'Invalid assignment ID format' });
      }

      const assignment = (await this.assignmentModel
        .findById(assignmentId)
        .lean()) as IAssignmentForm;
      if (!assignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      const currentDate = new Date();
      const assignmentDate = new Date(assignment.date);

      if (assignmentDate <= currentDate) {
        return res
          .status(400)
          .json({
            error:
              'The assignment deadline has passed. No more submissions allowed.',
          });
      }

      let existingResponse = await this.responseAssignmentModel.findOne({
        student: req.user?._id,
        assignment: assignmentId,
      });

      const responseFolder = path.join(
        'assignment-response',
        assignmentId.toString(),
      );

      if (existingResponse) {
        // Cast to our combined type
        const existingResponseDoc =
          existingResponse as unknown as AssignmentResponseDocument;

        if (existingResponseDoc.responseMaterials) {
          for (const responseFile of existingResponseDoc.responseMaterials) {
            await this.removeFile(responseFolder, responseFile.fileName, {
              enterprise: undefined,
              facility: undefined,
            });
          }
          existingResponseDoc.responseMaterials = [];
        }

        if (req.files && Array.isArray(req.files)) {
          for (const file of req.files as Express.Multer.File[]) {
            const sourcePath = path.join(
              process.env.UPLOADS_FOLDER || '',
              file.filename,
            );
            await this.moveFile(
              sourcePath,
              responseFolder,
              { enterprise: undefined, facility: undefined },
              file.filename,
            );
            existingResponseDoc.responseMaterials.push({
              displayName: file.originalname,
              fileName: file.filename,
            });
          }
        }

        const updatedResponse = await existingResponseDoc.save();
        await this.assignmentModel.findByIdAndUpdate(assignmentId, {
          $addToSet: { response_assignment: updatedResponse._id },
        });
        return res.status(200).json(updatedResponse);
      }

      // Create new response with the correct typing
      const newResponse = new this.responseAssignmentModel({
        student: req.user?._id,
        assignment: assignmentId,
        date: currentDate,
        responseMaterials: [],
      }) as unknown as AssignmentResponseDocument;

      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files as Express.Multer.File[]) {
          const sourcePath = path.join(
            process.env.UPLOADS_FOLDER || '',
            file.filename,
          );
          await this.moveFile(
            sourcePath,
            responseFolder,
            { enterprise: undefined, facility: undefined },
            file.filename,
          );
          newResponse.responseMaterials.push({
            displayName: file.originalname,
            fileName: file.filename,
          });
        }
      }

      const savedResponse = await newResponse.save();
      await this.assignmentModel.findByIdAndUpdate(assignmentId, {
        $addToSet: { response_assignment: savedResponse._id },
      });
      return res.status(200).json(savedResponse);
    } catch (err) {
      console.error('Error while adding/updating assignment response:', err);
      return res
        .status(500)
        .json({ error: 'Internal Server Error', message: (err as Error).message });
    }
  }

  public async getResponseAssignment(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const responseAssignment = await this.responseAssignmentModel.findOne({
        student: req.user?._id,
        assignment: req.params.assignmentId,
      });
      if (!responseAssignment) {
        return res.status(200).send({});
      }

      return res.status(200).send(responseAssignment);
    } catch (err) {
      console.error('Error fetching response assignment:', err);
      return res.status(500).send(err);
    }
  }

  public async getAllResponsesByAssignment(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const { assignmentId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
        return res.status(400).json({ error: 'Invalid assignment ID format' });
      }

      const responses = await this.responseAssignmentModel
        .find({ assignment: assignmentId })
        .populate('assignment')
        .populate('result');

      if (!responses || responses.length === 0) {
        return res.status(200).json([]);
      }

      return res.status(200).json(responses);
    } catch (err) {
      console.error('Error fetching all responses by assignment:', err);
      return res
        .status(500)
        .json({ error: 'Internal Server Error', message: (err as Error).message });
    }
  }

  public async deleteResponse(req: Request, res: Response): Promise<Response> {
    try {
      const { responseId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(responseId)) {
        return res.status(400).json({ error: 'Invalid response ID format' });
      }

      const response = (await this.responseAssignmentModel.findById(
        responseId,
      )) as unknown as AssignmentResponseDocument;
      if (!response) {
        return res.status(404).json({ error: 'Response not found' });
      }

      // Convert both IDs to strings for comparison
      const userId = req.user?._id?.toString();
      const responseStudentId = response.student.toString();

      if (userId !== responseStudentId && req.user?.role !== 'admin') {
        return res
          .status(403)
          .json({ error: 'You do not have permission to delete this response' });
      }

      const responseFolder = path.join(
        'assignment-response',
        response.assignment.toString(),
      );
      if (response.responseMaterials) {
        for (const file of response.responseMaterials) {
          await this.removeFile(responseFolder, file.fileName, {
            enterprise: undefined,
            facility: undefined,
          });
        }
      }

      await this.assignmentModel.findByIdAndUpdate(response.assignment, {
        $pull: { response_assignment: response._id },
      });
      await this.responseAssignmentModel.findByIdAndDelete(responseId);

      return res.status(200).json({ message: 'Response deleted successfully' });
    } catch (err) {
      console.error('Error while deleting response:', err);
      return res
        .status(500)
        .json({ error: 'Internal Server Error', message: (err as Error).message });
    }
  }

  private async moveFile(
    sourcePath: string,
    folder: string,
    user: { enterprise?: string; facility?: string },
    fileName: string,
  ): Promise<void> {
    const uploadDestination = process.env.UPLOADS_FOLDER || '';

    const destinationFolder = folder
      ? path.join(uploadDestination, folder)
      : uploadDestination;

    if (!fs.existsSync(destinationFolder)) {
      fs.mkdirSync(destinationFolder, { recursive: true });
    }

    const destinationPath = path.join(destinationFolder, fileName);

    return new Promise((resolve, reject) => {
      fs.rename(sourcePath, destinationPath, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }

  private async removeFile(
    folder: string,
    fileName: string,
    user: { enterprise?: string; facility?: string },
  ): Promise<void> {
    const uploadDestination = process.env.UPLOADS_FOLDER || '';

    const filePath = folder
      ? path.join(uploadDestination, folder, fileName)
      : path.join(uploadDestination, fileName);

    return new Promise((resolve, reject) => {
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
          return resolve();
        }

        fs.unlink(filePath, (unlinkErr) => {
          if (unlinkErr) return reject(unlinkErr);
          resolve();
        });
      });
    });
  }
}
