import { Request, Response } from "express";
import { Model } from "mongoose";
import { PaginationAndUserRequest, PaginationRequest } from "../../types/pagination";
import { getSubjectTypeModel, SubjectTypeDocument } from "../../square/models/subjectType.model";
import Lesson from "../../lycee/models/lesson.model";
import { ILessonForm } from "../../types/forms/lesson.interface";

export class LessonService {
  public async getLessonsBySubjectTypePagination(
    req: PaginationRequest,
    res: Response
  ): Promise<Response<{ message: string; savedLesson: ILessonForm[] }>> {
    try {
      const { subjectType, subjectId } = req.query;
      const { id } = req.params;
      const { page, limit } = req.pagination || {};

      if (!subjectType) {
        return res.status(400).json({ message: "SubjectType query parameter is required", savedLesson: [] });
      }

      // Get the SubjectType model
      const scholarityType = typeof req.query.scholarityType === "string" ? req.query.scholarityType : "";
      const SubjectType = getSubjectTypeModel(scholarityType);

      // Retrieve all SubjectType documents matching the provided type
      const subjectTypes = await SubjectType.find({ type: subjectType, subject: subjectId });

      // Extract SubjectType IDs
      const subjectTypeIds = subjectTypes.map((subjectTypeDoc: SubjectTypeDocument) => subjectTypeDoc._id);

      // Retrieve lessons that have a SubjectTypeId in the list of subjectTypeIds
      const lessons = await Lesson.find({ SubjectTypeId: { $in: subjectTypeIds }, classeId: id })
        .skip((Number(page || 1) - 1) * Number(limit || 10))
        .limit(Number(limit || 10))
        .populate("quizzes");
      const totalLessons = await Lesson.countDocuments({ SubjectTypeId: { $in: subjectTypeIds } });

      return res.status(200).json({
        message: "Lessons fetched successfully",
        savedLesson: lessons,
        totalPages: Math.ceil(totalLessons / Number(limit)),
        currentPage: Number(page),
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
