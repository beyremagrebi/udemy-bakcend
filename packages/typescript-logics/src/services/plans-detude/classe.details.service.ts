import { Model } from "mongoose";
import { ClasseModelType, ScholarityConfigModelType } from "../types/classe.service.types";
import { Request, Response } from "express";
import { ClasseDetailsHelper } from "../../helper/classe.details.helper";
import { getUserModel } from "../../square/models/user.model";
import { PaginationAndUserRequest } from "../../types/pagination";
class ClasseDetailsService<T extends string> {
    private readonly classeDetailsHelper: ClasseDetailsHelper<T>;
    private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    private readonly classeModel: Model<ClasseModelType<T>>;
    private readonly scholarityConfigType: T;
    constructor({ classeModel, scholarityConfigModel, scholarityConfigType }: { classeModel: Model<ClasseModelType<T>>; scholarityConfigModel: Model<ScholarityConfigModelType<T>>; scholarityConfigType: T; }) {
        this.scholarityConfigType = scholarityConfigType;
        this.classeModel = classeModel;
        this.scholarityConfigModel = scholarityConfigModel;
        this.classeDetailsHelper = new ClasseDetailsHelper<T>(classeModel, () => getUserModel());
    }
    public async updateStudentInClasse(req: Request, res: Response): Promise<Response<{ message: string; }, Record<string, any>>> {
        const { classeId } = req.params;
        const { studentsToAdd, studentsToDelete } = req.body;
        try {
            const updateStudentInClasse = await this.classeDetailsHelper.updateStudentInClasse(classeId, studentsToAdd, studentsToDelete);
            if (!updateStudentInClasse.success) return res.status(400).json({ message: updateStudentInClasse.message });
            return res.status(200).json({ message: updateStudentInClasse.message });
        } catch (error: any) {
            return res.status(500).json({ message: error.message });
        }
    }
    public async getSubjectsByClassByRole(req: Request, res: Response): Promise<Response | void> {
      const { classId, userId } = req.params;
      try {
        const user = await getUserModel().findById(userId);

        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        const classe = await this.classeModel.findById(classId)
          .populate({
            path: 'teachings',
            populate: [
              { path: 'instructor' },
              {
                path: 'subjectType',
                populate: {
                  path: 'subject',
                  populate: {
                    path: 'types'
                  }
                }
              },
            ],
          })
          .exec();

        if (!classe) {
          return res.status(404).json({ message: 'Class not found' });
        }

        let subjects: any[] = [];
        if ((user.toObject() as any).role === 'instructor') {
          subjects = classe.teachings
            .filter((teaching: any) => teaching.instructor && teaching.instructor._id.equals(userId))
            .map((teaching: any) => teaching.subjectType.subject);
        } else {
          subjects = classe.teachings.map((teaching: any) => teaching.subjectType.subject);
        }

        const uniqueSubjects = Array.from(
          new Map(subjects.map((subject: any) => [subject._id.toString(), subject])).values()
        );

        return res.status(200).json(uniqueSubjects);
      } catch (error: any) {
        console.error('Error fetching subjects by class and role:', error.message);
        return res.status(500).json({ message: 'Internal server error' });
      }
    }
    
}

export default ClasseDetailsService;
