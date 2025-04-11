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

  public async createLesson(req: Request, res: Response): Promise<Response> {
    const { title, description, studyMaterials, subjectId, classeId, instructorId } = req.body;
    const { subjectType } = req.query;
    const scholarityConfigId = req.query.scholarityConfigId as string;

    try {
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

  // public async getLessonsBySubjectTypePagination(
  //   req: PaginationRequest,
  //   res: Response
  // ): Promise<Response> {
  //   try {
  //     const { subjectType, subjectId } = req.query;
  //     const { id } = req.params;
  //     const page = req.pagination?.page || 1;
  //     const limit = req.pagination?.limit || 10;

  //     if (!subjectType) {
  //       return res.status(400).json({ message: "SubjectType query parameter is required", savedLesson: [] });
  //     }

  //     const SubjectType = getSubjectTypeModel(scholarityType || this.scholarityConfigType);
  //     const SubjectType = getSubjectTypeModel(scholarityType);
  //     const subjectTypes = await SubjectType.find({ type: subjectType, subject: subjectId });
  //     const subjectTypeIds = subjectTypes.map((subjectTypeDoc: SubjectTypeDocument) => subjectTypeDoc._id);

  //     const lessons = await LessonLycee.find({ SubjectTypeId: { $in: subjectTypeIds }, classeId: id })
  //       .skip((page - 1) * limit)
  //       .limit(limit)

  //     const totalLessons = await LessonLycee.countDocuments({ SubjectTypeId: { $in: subjectTypeIds } });

  //     return res.status(200).json({
  //       message: "Lessons fetched successfully",
  //       savedLesson: lessons,
  //       totalPages: Math.ceil(totalLessons / limit),
  //       currentPage: page,
  //     });
  //   } catch (error) {
  //     console.error("Error fetching lessons by SubjectType:", error);
  //     return res.status(500).json({
  //       message: "An error occurred while fetching lessons by SubjectType.",
  //       savedLesson: [],
  //     });
  //   }
  // }
}
function deleteFile(fileName: any) {
  throw new Error("Function not implemented.");
}

