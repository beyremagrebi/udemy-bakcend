import { Request, Response } from "express";
import mongoose, { Model, Types } from "mongoose";
import { getSubjectTypeModel, SubjectTypeDocument } from "../../square/models/subjectType.model";
import { getUserModel, UserDocument } from "../../square/models/user.model";
import LessonLycee from "../../lycee/models/lesson.model";
import { ILessonForm } from "../../types/forms/lesson.interface";
import { getSubjectModel, SubjectDocument } from "../../square/models/subject.model";
import { ClasseModelType, ScholarityConfigModelType } from "../../services/types/classe.service.types";
import { PaginationRequest } from "../../types/pagination";

// Extend the Request interface to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: { _id: string; role: string };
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

  public async createLesson(
    req: Request,
    res: Response
  ): Promise<Response> {
    const { title, description, studyMaterials, meetCode, isLocked, subjectId, classeId, sharedSubjectId } = req.body;
    const { subjectType } = req.query;

    try {
      // Validate user
      const user = await this.userModel.findById(req.user?._id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check permissions
      const allowedRoles = ["admin", "company-admin", "utilisateur", "instructor"];
      if (!allowedRoles.includes((user.toObject() as any).role)) {
        return res.status(403).json({ error: "You are not allowed to perform this action" });
      }
      // Validate required fields
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }

      let matchingType: SubjectTypeDocument | null = null;
      let validatedClasseId: Types.ObjectId | undefined;

      // Subject-specific validation
      if (subjectId) {
        if (!mongoose.Types.ObjectId.isValid(subjectId)) {
          return res.status(400).json({ error: "Invalid subjectId" });
        }

        const subject = await this.subjectModel.findById(subjectId);
        if (!subject) {
          return res.status(400).json({ error: "Subject not found" });
        }

        const subjectTypeDocs = await this.subjectTypeModel.find({
          _id: { $in: subject.types },
        });

        if (!subjectTypeDocs.length) {
          return res.status(400).json({ error: "SubjectTypes not found" });
        }

        matchingType = subjectTypeDocs.find(
          (typeDoc) => String(typeDoc.type).toLowerCase() === String(subjectType).toLowerCase()
        ) || null;

        if (!matchingType) {
          return res.status(400).json({
            error: `The SubjectType is not '${subjectType}'. Lesson creation is not allowed.`,
          });
        }

        // Validate class if subject is provided
        if (!classeId || !mongoose.Types.ObjectId.isValid(classeId)) {
          return res.status(400).json({ error: "Valid ClassId is required when subjectId is provided" });
        }

        const classe = await this.classeModel.findById(classeId);
        if (!classe) {
          return res.status(400).json({ error: "Class not found" });
        }
        validatedClasseId = classe._id;

        // Check for duplicate lesson titles
        const existingLesson = await LessonLycee.findOne({
          SubjectTypeId: matchingType._id,
          classeId: validatedClasseId,
          title: { $regex: new RegExp(`^${title}$`, "i") },
        });

        if (existingLesson) {
          return res.status(400).json({
            message: `The lesson title '${title}' has already been used for this subject and class. Please choose another one!`,
          });
        }
      }

      // Shared subject validation
      if (sharedSubjectId) {
        if (!mongoose.Types.ObjectId.isValid(sharedSubjectId)) {
          return res.status(400).json({ error: "Invalid sharedSubjectId" });
        }

        const existingLesson = await LessonLycee.findOne({
          sharedSubjectId,
          title: { $regex: new RegExp(`^${title}$`, "i") },
        });

        if (existingLesson) {
          return res.status(400).json({
            message: `The lesson title '${title}' has already been used for this shared subject. Please choose another one!`,
          });
        }
      }

      // Validate studyMaterials structure
      const validatedStudyMaterials: IStudyMaterial[] = [];
      if (Array.isArray(studyMaterials)) {
        for (const material of studyMaterials) {
          if (!material.displayName || !material.fileName) {
            return res.status(400).json({ error: "Each study material must have both displayName and fileName" });
          }
          validatedStudyMaterials.push({
            displayName: material.displayName,
            fileName: material.fileName,
          });
        }
      }

      // Create new lesson
      const newLesson = new LessonLycee({
        title,
        description,
        studyMaterials: validatedStudyMaterials,
        SubjectTypeId: subjectId && matchingType ? matchingType._id : undefined,
        instructorId: user._id,
        classeId: subjectId ? validatedClasseId : undefined,
        meetCode,
        isLocked: isLocked ?? true, // Default to true as per model
        sharedSubjectId,
      });

      const savedLesson = await newLesson.save();

      return res.status(201).json({
        message: "Lesson added successfully",
        savedLesson,
      });
    } catch (error) {
      console.error("Error in createLesson:", error);
      return res.status(500).json({
        message: "Internal Server Error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  public async getLessonsBySubjectTypePagination(
    req: PaginationRequest,
    res: Response
  ): Promise<Response> {
    try {
      const { subjectType, subjectId } = req.query;
      const { id } = req.params;
      const page = req.pagination?.page || 1;
      const limit = req.pagination?.limit || 10;

      if (!subjectType) {
        return res.status(400).json({ message: "SubjectType query parameter is required", savedLesson: [] });
      }

      const scholarityType = typeof req.query.scholarityType === "string" ? req.query.scholarityType : "";
      const SubjectType = getSubjectTypeModel(scholarityType);
      const subjectTypes = await SubjectType.find({ type: subjectType, subject: subjectId });
      const subjectTypeIds = subjectTypes.map((subjectTypeDoc: SubjectTypeDocument) => subjectTypeDoc._id);

      const lessons = await LessonLycee.find({ SubjectTypeId: { $in: subjectTypeIds }, classeId: id })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("quizzes");

      const totalLessons = await LessonLycee.countDocuments({ SubjectTypeId: { $in: subjectTypeIds } });

      return res.status(200).json({
        message: "Lessons fetched successfully",
        savedLesson: lessons,
        totalPages: Math.ceil(totalLessons / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error("Error fetching lessons by SubjectType:", error);
      return res.status(500).json({
        message: "An error occurred while fetching lessons by SubjectType.",
        savedLesson: [],
      });
    }
  }
}
