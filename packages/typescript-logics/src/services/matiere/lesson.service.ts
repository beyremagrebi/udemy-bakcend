/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
import { Request, Response } from "express";
import mongoose, { Model, Types } from "mongoose";
import { getUserModel, UserDocument } from "../../square/models/user.model";
import { ILessonForm } from "../../types/forms/lesson.interface";
import { getSubjectModel, SubjectDocument } from "../../square/models/subject.model";
import { ClasseModelType, ScholarityConfigModelType } from "../../services/types/classe.service.types";
import { PaginationRequest } from "../../types/pagination";
import fs from 'fs';
import path from 'path';
import { getSubjectTypeModel, SubjectTypeDocument } from "../../square/models/subjectType.model";
import { LessonLycee } from "../../lycee/models/lesson.model";

// Extend the Request interface to include the user property
declare global {
  namespace Express {
    interface Request {
      //user?: { _id: string; role: string };
        user?: UserDocument; 
    }
  }
}

interface IStudyMaterial {
  displayName: string;
  fileName: string;
}

export class LessonService<T extends string = string> {
   private readonly subjectModel: Model<SubjectDocument>;
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly userModel: Model<UserDocument>;
  private readonly subjectTypeModel: Model<SubjectTypeDocument>;
  private readonly scholarityConfigType: T;
  private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;

  constructor({
    classeModel ,
    scholarityConfigType,
    scholarityConfigModel
  }: {
      classeModel: Model<ClasseModelType<T>>
      scholarityConfigType: T;
      scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    }) {
    this.scholarityConfigType = scholarityConfigType;
    this.subjectModel = getSubjectModel(this.scholarityConfigType);
    this.classeModel = classeModel;
    this.userModel = getUserModel();
    this.subjectTypeModel = getSubjectTypeModel(this.scholarityConfigType);
   this.scholarityConfigModel = scholarityConfigModel;
  }

  public async createLesson(req: Request, res: Response): Promise<Response> {
    const { title, description, studyMaterials, subjectId, classeId, instructorId } = req.body;
    const { subjectType } = req.query;
    const scholarityConfigId = req.query.scholarityConfigId as string;
    const user = req.user;

    try {
      if (
      user?.role !== "admin" &&
      user?.role !== "company-admin" &&
      user?.role !== "utilisateur" &&
      user?.role !== "instructor"
    ) {
      return res.status(403).json({ error: "You are not allowed to make this action" });
    }
        // Validate required fields
        if (!title) return res.status(400).json({ error: "Title is required" });
        if (!subjectId) return res.status(400).json({ error: "Subject ID is required" });
        if (!classeId) return res.status(400).json({ error: "Class ID is required" });
        console.log("scholarityType", this.scholarityConfigType);
        // Validate subject exists
        const subject = await this.subjectModel.findById(subjectId);
        if (!subject) return res.status(404).json({ error: "Subject not found" });

        // Convert subject.types to ObjectIds if they aren't already
        const subjectTypeIds = (subject.types || []).map(type =>
            type instanceof Types.ObjectId ? type : new Types.ObjectId(type)
        );

        console.log("Looking for subject types with IDs:", subjectTypeIds);

        // Get subject types
        const subjectTypes = await this.subjectTypeModel.find({
            _id: { $in: subjectTypeIds }
        });

        console.log("Found subject types:", subjectTypes);

        if (subjectTypes.length === 0) {
            // Additional debug: Check if collection has any documents
            const allTypesCount = await this.subjectTypeModel.countDocuments({});
            console.log("Total subject types in collection:", allTypesCount);

            return res.status(404).json({
                error: "No subject types found for this subject",
                details: {
                    subjectId,
                    requestedTypeIds: subjectTypeIds.map(id => id.toString()),
                    totalTypesInDB: allTypesCount,
                    suggestion: "Please verify the subject types exist in the database"
                }
            });
        }

        // Find matching subject type
        let matchingType: SubjectTypeDocument & { _id: Types.ObjectId } | null = null;

        if (subjectType) {
            matchingType = subjectTypes.find(
                (typeDoc) => String((typeDoc.toObject() as SubjectTypeDocument & { type: string }).type).toLowerCase() === String(subjectType).toLowerCase()
            ) || null;

            if (!matchingType) {
                return res.status(400).json({
                    error: `Subject type '${subjectType}' not found for this subject`,
                    availableTypes: subjectTypes.map(t => (t.toObject() as SubjectTypeDocument & { type: string }).type)
                });
            }
        } else {
            matchingType = subjectTypes[0];
        }

        // Validate class exists
        const classe = await this.classeModel.findById(classeId);
        if (!classe) return res.status(404).json({ error: "Class not found" });

        // Check for duplicate lesson titles
        const existingLesson = await LessonLycee.findOne({
            SubjectTypeId: matchingType?._id,
            classeId: classe._id,
            title: { $regex: new RegExp(`^${title}$`, "i") },
        });

        if (existingLesson) {
            return res.status(400).json({
                message: `The lesson title '${title}' already exists for this subject and class`,
            });
        }

        // Create new lesson
        const newLesson = new LessonLycee({
            title,
            description: description || "",
            studyMaterials: studyMaterials || [],
            SubjectTypeId: matchingType._id,
            instructorId: instructorId || req.user?._id,
            classeId: classe._id,
            isLocked: true,
            quizzes: [],
            createdAt: new Date(),
            updatedAt: new Date()
        });

        const savedLesson = await newLesson.save();

        // Return response in the exact format you specified
        return res.status(201).json({
            message: "Lesson added successfully",
            savedLesson: {
                title: savedLesson.title,
                description: savedLesson.description,
                studyMaterials: savedLesson.studyMaterials,
                SubjectTypeId: savedLesson.SubjectTypeId,
                instructorId: savedLesson.instructorId,
                classeId: savedLesson.classeId,
                isLocked: savedLesson.isLocked,
                _id: savedLesson._id,
                createdAt: savedLesson.createdAt,
                updatedAt: savedLesson.updatedAt,
                __v: savedLesson.__v
            }
        });

    } catch (error) {
        console.error("Error creating lesson:", error);
        return res.status(500).json({
            message: "Internal server error",
            error: error instanceof Error ? error.message : "Unknown error",
            ...(process.env.NODE_ENV === 'development' && {
                stack: error instanceof Error ? error.stack : undefined
            })
        });
    }
}
public async getLessonsBySubjectTypePagination(req: Request, res: Response): Promise<Response> {
  try {
    const { subjectType, subjectId } = req.query;

    if (!subjectId) {
      return res.status(400).json({ error: "SubjectId query parameter is required" });
    }
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query as { page?: string; limit?: string };

    const subjectTypes = await this.subjectTypeModel.find({
      type: { $regex: new RegExp(`^${subjectType}$`, "i") },
      subject: new Types.ObjectId(subjectId as string)
    });
    console.log("subjectTypes", subjectTypes);
    if (subjectTypes.length === 0) {
      return res.status(404).json({ error: "No subject types found for the given criteria" });
    }

    // Extract SubjectType IDs
    const subjectTypeIds = subjectTypes.map(subjectTypeDoc => subjectTypeDoc._id);

    // Retrieve lessons that have a SubjectTypeId in the list of subjectTypeIds
    const lessons = await LessonLycee.find({
      SubjectTypeId: { $in: subjectTypeIds },
      classeId: id
    })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const totalLessons = await LessonLycee.countDocuments({
      SubjectTypeId: { $in: subjectTypeIds },
      classeId: id
    });

    return res.status(200).json({
      data: lessons,
      totalPages: Math.ceil(totalLessons / Number(limit)),
      currentPage: Number(page),
    });
  } catch (error) {
    console.error("Error fetching lessons by SubjectType:", error);
    return res.status(500).json({
      error: "An error occurred while fetching lessons by SubjectType."
    });
  }
}

public async updateLesson(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  const user = req.user;
  const lesson = req.body;

  try {
    // Ensuring the user has the appropriate role
    if (
      user?.role !== "admin" &&
      user?.role !== "company-admin" &&
      user?.role !== "utilisateur" &&
      user?.role !== "instructor"
    ) {
      return res.status(403).json({ error: "You are not allowed to make this action" });
    }

    // Find lesson by ID
    const lessonToUpdate = await LessonLycee.findById(id);
    if (!lessonToUpdate) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    // Validate title
    if (!lesson.title) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Check for duplicate lesson titles
    if (lessonToUpdate.title !== lesson.title) {
      const existingLessonName = new Set(
        (await LessonLycee.find()).map((lsn) => lsn.title.toLowerCase())
      );

      if (existingLessonName.has(lesson.title.toLowerCase())) {
        return res.status(400).json({
          message: `The lesson title '${lesson.title}' has already been used. Please choose another one!`,
        });
      }
    }

    // Update the lesson with the provided data
    const updatedLesson = await LessonLycee.findByIdAndUpdate(
      id,
      {
        title: lesson.title,
        description: lesson.description,
        studyMaterials: lesson.studyMaterials,
        meetCode: lesson.meetCode,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!updatedLesson) {
      return res.status(404).json({ error: "Lesson not found after update" });
    }

    // Return the updated lesson
    return res.status(200).json({
      message: "Lesson updated successfully",
      updatedLesson,
    });
  } catch (error) {
    console.error("Error updating lesson:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
      ...(process.env.NODE_ENV === "development" && {
        stack: error instanceof Error ? error.stack : undefined,
      }),
    });
  }
}
public async deleteLesson(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  const user = req.user;

  try {
    // Validate user permissions
    if (
      user?.role !== "admin" &&
      user?.role !== "company-admin" &&
      user?.role !== "utilisateur" &&
      user?.role !== "instructor"
    ) {
      return res.status(403).json({ error: "You are not allowed to perform this action" });
    }

    // Find lesson by ID
    const lessonToDelete = await LessonLycee.findById(id);
    if (!lessonToDelete) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    // Delete associated files
    if (lessonToDelete.studyMaterials && lessonToDelete.studyMaterials.length > 0) {
      const uploadsDir = process.env.UPLOADS_FOLDER || path.join(__dirname, '..', '..', 'uploads');
      
      for (const file of lessonToDelete.studyMaterials) {
        if (file.fileName) {
          const fullPath = path.join(uploadsDir, 'lesson', file.fileName);
          try {
            await this.deleteFile(fullPath);
          } catch (error) {
            console.error(`Error deleting file ${file.fileName}:`, error);
            // Continue with deletion even if file deletion fails
          }
        }
      }
    }

    // Delete the lesson from database
    await LessonLycee.findByIdAndDelete(id);

    return res.status(200).json({ 
      message: "Lesson deleted successfully",
      deletedLessonId: id
    });

  } catch (error) {
    console.error("Error deleting lesson:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
      ...(process.env.NODE_ENV === 'development' && {
        stack: error instanceof Error ? error.stack : undefined
      })
    });
  }
}

private async deleteFile(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if file exists before trying to delete
    fs.access(filePath, fs.constants.F_OK, (err) => {
      if (err) {
        console.log("File doesn't exist, skipping deletion:", filePath);
        return resolve();
      }

      fs.unlink(filePath, (err) => {
        if (err) {
          console.error("Failed to delete file:", filePath, err);
          reject(err);
        } else {
          console.log("Successfully deleted file:", filePath);
          resolve();
        }
      });
    });
  });
}

public async lockUnlockLesson(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;

  try {
    // Attempt to find the lesson by its ID
    const lesson = await LessonLycee.findById(id);

    // If the lesson doesn't exist, return a 404 error
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    // Toggle the lock status of the lesson
    lesson.isLocked = !lesson.isLocked;

    // Save the updated lesson
    const updatedLesson = await lesson.save();

    // Respond with a success message and the updated lesson
    return res.status(200).json({
      message: "Lesson updated successfully",
      updatedLesson,
    });
  } catch (error) {
    console.error("Error toggling lesson lock status:", error);

    // Respond with a 500 status code and an appropriate error message
    return res.status(500).json({
      message: "Internal Server Error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
public async deleteFilesOfLesson(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  let { filesToDelete } = req.query;

  if (!Array.isArray(filesToDelete)) {
    filesToDelete = filesToDelete ? [filesToDelete as string] : [];
  }

  try {
    // Find lesson by ID
    const lessonToUpdate = await LessonLycee.findById(id);
    if (!lessonToUpdate) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const uploadsDir = process.env.UPLOADS_FOLDER || path.join(__dirname, '..', '..', 'uploads');

    // Deleting the files
    for (const fileName of filesToDelete as string[]) {
      const studyMaterial = lessonToUpdate.studyMaterials.find(
        (e) => e.fileName === fileName
      );

      if (studyMaterial) {
        // Remove the study material from the lesson
        lessonToUpdate.studyMaterials = lessonToUpdate.studyMaterials.filter(
          (e) => e.fileName !== fileName
        );

        const fullPath = path.join(uploadsDir, 'lesson', fileName);
        try {
          await this.deleteFile(fullPath);
        } catch (error) {
          console.error(`Error deleting file ${fileName}:`, error);
          // Continue with other files even if one fails
        }
      } else {
        return res.status(404).json({ message: `File ${fileName} not found` });
      }
    }

    // Save the lesson
    const savedLesson = await lessonToUpdate.save();

    return res.status(200).json({ 
      message: "File(s) deleted successfully", 
      savedLesson 
    });
  } catch (error) {
    console.error("Error deleting files of lesson:", error);
    return res.status(500).json({ 
      message: "Internal Server Error",
      error: error instanceof Error ? error.message : "Unknown error" 
    });
  }
}
public async updateStudyMaterial(req: Request, res: Response): Promise<Response> {
  const { lessonId, studyMaterial } = req.body;

  try {
    // Find lesson by ID and update the specific studyMaterial item
    const lessonToUpdate = await LessonLycee.findOneAndUpdate(
      {
        _id: lessonId,
        "studyMaterials._id": studyMaterial._id,
      },
      {
        $set: {
          "studyMaterials.$.displayName": studyMaterial.displayName,
        },
      },
      { new: true } // To return the updated document
    );

    if (!lessonToUpdate) {
      return res.status(404).json({ message: "Lesson or studyMaterial not found" });
    }

    return res.json({ lesson: lessonToUpdate });
  } catch (error) {
    console.error("Error updating study material:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}
}

