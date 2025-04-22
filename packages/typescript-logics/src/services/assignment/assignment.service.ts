/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */

import { Request, Response } from "express";
import mongoose, { Model, Document, Types } from "mongoose";
import path from "path";
import fs from "fs";
import parseDate from "../../helper/handleFormat.helper";
import { IAssignmentForm } from "../../types/forms/assignments/assignment.interface";
import { ClasseModelType } from "../../services/types/classe.service.types";
import { Multer } from "multer"; 
import { UserDocument } from "../../square/models/user.model";

declare global {
  namespace Express {
    interface Request {
      //user?: { _id: string; role: string };
        user?: UserDocument; 
    }
    export interface Multer {
      File: Express.Multer.File;
    }
  }
}

interface IAssignmentMaterial {
  displayName: string;
  fileName: string;
}

interface IAssignmentBase extends Document {
  title: string;
  description?: string;
  subject: Types.ObjectId;
  classe: Types.ObjectId;
  creator: Types.ObjectId;
  assignmentType: "quiz" | "file";
  quiz?: Types.ObjectId;
  assignmentMaterials: IAssignmentMaterial[];
  response_assignment: Types.ObjectId[];
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Helper interface for file operations
interface FileOperationUserContext {
  enterprise?: string;
  facility?: string;
}

export class AssignmentService<T extends string = string> {
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly assignmentModel: Model<IAssignmentBase>;
  private readonly scholarityConfigType: T;

  constructor({
    classeModel,
    assignmentModel,
    scholarityConfigType,
  }: {
    classeModel: Model<ClasseModelType<T>>;
    assignmentModel: Model<IAssignmentBase>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.classeModel = classeModel;
    this.assignmentModel = assignmentModel;
  }

  public async getAllAssignmentByClass(req: Request, res: Response): Promise<Response> {
    try {
      console.log('Received request for:', req.originalUrl);
      const { classId } = req.params;
      console.log('Fetching assignments for class:', classId); 
      if (!mongoose.Types.ObjectId.isValid(classId)) {
        return res.status(400).json({ error: 'Invalid class ID format' });
      }

      const classe = await this.classeModel.findById(classId);
      if (!classe) {
        return res.status(404).json({
          message: 'Undefined class',
          status: 404,
        });
      }

      // Create base query without explicit typing
      const query = this.assignmentModel.find({ classe: classe._id });

      // Apply all populate operations at once
      const populatedQuery = query
        .populate('subject', 'name')
        .populate('creator', 'firstName lastName')
        .populate('classe', 'name')
        .populate({
          path: 'quiz',
          populate: [
            { path: 'instructor', select: 'firstName lastName' },
            { path: 'subject', select: 'name' },
          ],
        });

      // Conditionally add student-specific population
      const finalQuery = req.user?.role === 'student'
        ? populatedQuery.populate({
            path: 'response_assignment',
            match: { student: req.user._id },
            select: '-__v',
          })
        : populatedQuery;

      // Use type assertion if needed
      const assignments = await finalQuery.exec() as any;

      return res.status(200).json(assignments);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }


  public async addNewAssignmentsToClass(req: Request, res: Response): Promise<Response> {
    try {
      const { classId } = req.params;
      const data: Partial<IAssignmentForm> = req.body;

      if (req.user?.role !== "instructor") {
        return res.status(403).json({ error: "You are not authorized for this action" });
      }

      if (!mongoose.Types.ObjectId.isValid(classId)) {
        return res.status(400).json({ error: "Invalid class ID format" });
      }

      if (!data.subjectId || !req.user?._id) {
        return res.status(400).json({ error: "Missing required fields: subjectId and creatorId." });
      }

      if (!data.date) {
        return res.status(400).json({ error: "Date is required." });
      }

      const assignmentDate = parseDate(data.date.toString());
      if (!assignmentDate) {
        return res.status(400).json({ error: "Invalid date format. Please provide a valid date." });
      }

      if (assignmentDate <= new Date()) {
        return res.status(400).json({ error: "The date must be in the future." });
      }

      // Convert req.user._id to string before creating an ObjectId
      const userId = req.user._id instanceof mongoose.Types.ObjectId
        ? req.user._id
        : new mongoose.Types.ObjectId(String(req.user._id));

      const newAssignmentData = {
        classe: new mongoose.Types.ObjectId(classId),
        title: data.title,
        description: data.description,
        subject: new mongoose.Types.ObjectId(data.subjectId.toString()),
        creator: userId,
        assignmentType: data.assignmentType || "file",
        date: assignmentDate,
        assignmentMaterials: [] as IAssignmentMaterial[],
      };

      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const assignmentFolder = path.join("assignment");
      const files = req.files as Express.Multer.File[];

      // Create a properly typed user context for file operations
      const userContext: FileOperationUserContext = {
        facility: req.user.facility ? req.user.facility.toString() : undefined
      };

      for (const file of files) {
        const sourcePath = path.join(process.env.UPLOADS_FOLDER || "", file.filename);
        await this.moveFile(
          sourcePath,
          assignmentFolder,
          userContext,
          file.filename
        );

        newAssignmentData.assignmentMaterials.push({
          displayName: file.originalname,
          fileName: file.filename,
        });
      }

      const savedAssignment = await this.assignmentModel.create(newAssignmentData);
      return res.status(201).json(savedAssignment);
    } catch (err) {
      console.error("Error while adding new assignment:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  public async deleteAssignment(req: Request, res: Response): Promise<Response> {
    try {
      const { assignmentId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
        return res.status(400).json({ error: "Invalid assignment ID format" });
      }

      const assignment = await this.assignmentModel.findById(assignmentId);
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Convert both ObjectIds to strings for comparison
      const userId = req.user?._id ? req.user._id.toString() : "";
      const creatorId = assignment.creator.toString();

      if (userId !== creatorId && req.user?.role !== "admin") {
        return res.status(403).json({ error: "You do not have permission to delete this assignment" });
      }

      const assignmentFolder = path.join("assignment");
      
      // Create a properly typed user context for file operations
      const userContext: FileOperationUserContext = {
        facility: req.user?.facility ? req.user.facility.toString() : undefined
      };
      
      for (const assignmentFile of assignment.assignmentMaterials) {
        await this.removeFile(
          assignmentFolder,
          assignmentFile.fileName,
          userContext
        );
      }

      await assignment.deleteOne();
      return res.status(200).json({ message: "Assignment deleted successfully" });
    } catch (err) {
      console.error("Error while deleting assignment:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  public async updateAssignment(req: Request, res: Response): Promise<Response> {
    try {
      const { assignmentId } = req.params;
      const data: Partial<IAssignmentForm> = req.body;

      if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
        return res.status(400).json({ error: "Invalid assignment ID format" });
      }

      if (req.user?.role !== "instructor") {
        return res.status(403).json({ error: "You are not authorized for this action" });
      }

      const existingAssignment = await this.assignmentModel.findById(assignmentId);
      if (!existingAssignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Convert both ObjectIds to strings for comparison
      const userId = req.user._id.toString();
      const creatorId = existingAssignment.creator.toString();

      if (userId !== creatorId) {
        return res.status(403).json({ error: "You can only update your own assignments" });
      }

      if (data.date) {
        const assignmentDate = parseDate(data.date.toString());
        if (!assignmentDate) {
          return res.status(400).json({ error: "Invalid date format. Please provide a valid date." });
        }
        if (assignmentDate <= new Date()) {
          return res.status(400).json({ error: "The date must be in the future." });
        }
        existingAssignment.date = assignmentDate;
      }

      existingAssignment.title = data.title || existingAssignment.title;
      existingAssignment.description = data.description || existingAssignment.description;

      if (req.files && Array.isArray(req.files)) {
        const assignmentFolder = path.join("assignment");

        // Create a properly typed user context for file operations
        const userContext: FileOperationUserContext = {
          facility: req.user.facility ? req.user.facility.toString() : undefined
        };

        // Remove existing files
        for (const assignmentFile of existingAssignment.assignmentMaterials) {
          await this.removeFile(
            assignmentFolder,
            assignmentFile.fileName,
            userContext
          );
        }

        // Add new files
        existingAssignment.assignmentMaterials = [];
        const files = req.files as Express.Multer.File[];
        for (const file of files) {
          const sourcePath = path.join(process.env.UPLOADS_FOLDER || "", file.filename);
          await this.moveFile(
            sourcePath,
            assignmentFolder,
            userContext,
            file.filename
          );

          existingAssignment.assignmentMaterials.push({
            displayName: file.originalname,
            fileName: file.filename,
          });
        }
      }

      const updatedAssignment = await existingAssignment.save();
      return res.status(200).json(updatedAssignment);
    } catch (err) {
      console.error("Error while updating assignment:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  private async getEnterprisePath(user: FileOperationUserContext): Promise<string> {
    let enterpriseId: string;

    if (user.enterprise) {
      enterpriseId = user.enterprise;
    } else if (user.facility) {
      const facility = await this.classeModel.findById(user.facility);
      if (!facility) throw new Error("Facility not found");

      const enterpriseIdValue = (facility as any).enterpriseId;
      enterpriseId = typeof enterpriseIdValue === 'object' ? 
        enterpriseIdValue.toString() : 
        String(enterpriseIdValue);
    } else {
      throw new Error("Neither enterprise nor facility provided");
    }

    return path.join(process.env.UPLOADS_FOLDER || "", "enterprise-" + enterpriseId, "storage");
  }

  private async moveFile(
    sourcePath: string,
    folder: string,
    user: FileOperationUserContext,
    fileName: string
  ): Promise<void> {
    const uploadDestination = await this.getEnterprisePath(user);
    const destinationFolder = path.join(uploadDestination, folder);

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
    user: FileOperationUserContext
  ): Promise<void> {
    const uploadDestination = await this.getEnterprisePath(user);
    const filePath = path.join(uploadDestination, folder, fileName);

    return new Promise((resolve, reject) => {
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) return resolve();

        fs.unlink(filePath, (unlinkErr) => {
          if (unlinkErr) return reject(unlinkErr);
          resolve();
        });
      });
    });
  }
}