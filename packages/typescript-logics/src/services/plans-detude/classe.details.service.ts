import { Request, Response } from 'express';
import { Model, Types } from 'mongoose';
import { ClasseDetailsHelper } from '../../helper/classe.details.helper';
import { UserDocument, getUserModel } from '../../square/models/user.model';
import {
  ClasseModelType,
  ScholarityConfigModelType,
} from '../types/classe.service.types';

class ClasseDetailsService<T extends string> {
  private readonly classeDetailsHelper: ClasseDetailsHelper<T>;
  private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly userModel: Model<UserDocument>;
  private readonly scholarityConfigType: T;

  constructor({
    classeModel,
    scholarityConfigModel,
    scholarityConfigType,
  }: {
    classeModel: Model<ClasseModelType<T>>;
    scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    scholarityConfigType: T;
  }) {
    this.scholarityConfigType = scholarityConfigType;
    this.classeModel = classeModel;
    this.scholarityConfigModel = scholarityConfigModel;
    this.userModel = getUserModel();
    this.classeDetailsHelper = new ClasseDetailsHelper<T>(classeModel, () =>
      this.userModel, 
    );
  }

  public async updateStudentInClasse(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    try {
      const { classeId, studentsToAdd, studentsToDelete } = req.body;
  
      if (!classeId) {
        return res.status(400).json({ success: false, message: 'Class ID is required' });
      }
  
      if (!Array.isArray(studentsToAdd) || !Array.isArray(studentsToDelete)) {
        return res.status(400).json({ success: false, message: 'Invalid payload format' });
      }
  
      const classe = await this.classeModel.findById(classeId);
      if (!classe) {
        return res.status(404).json({ success: false, message: 'Class not found' });
      }
  
      // Add students to class
      if (studentsToAdd.length > 0) {
        await this.classeModel.findByIdAndUpdate(classeId, {
          $addToSet: { students: { $each: studentsToAdd.map(id => new Types.ObjectId(id)) } }
        });
  
        await this.userModel.updateMany(
          { _id: { $in: studentsToAdd } },
          { $set: { classe: classeId } }
        );
      }
  
      // Remove students from class
      if (studentsToDelete.length > 0) {
        await this.classeModel.findByIdAndUpdate(classeId, {
          $pull: { students: { $in: studentsToDelete.map(id => new Types.ObjectId(id)) } }
        });
  
        await this.userModel.updateMany(
          { _id: { $in: studentsToDelete } },
          { $set: { classe: null } }
        );
      }
  
      return res.status(200).json({ success: true, message: 'Students updated successfully' });
    } catch (error) {
      console.error('Error updating students in class:', error);
      return res.status(500).json({ success: false, message: 'Failed to update students' });
    }
  }
  

  public async getSubjectsByClassByRole(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    const { classId, userId } = req.params;
    try {
      const user = await getUserModel().findById(userId);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const classe = await this.classeModel
        .findById(classId)
        .populate({
          path: 'teachings',
          populate: [
            { path: 'instructor' },
            {
              path: 'subjectType',
              populate: {
                path: 'subject',
                populate: {
                  path: 'types',
                  populate:{
                   path: 'profs'
                   }
                },
              },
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
          .filter(
            (teaching: any) =>
teaching.instructor &&               teaching.instructor._id.equals(userId),
          )
          .map((teaching: any) => teaching.subjectType.subject);
      } else {
         subjects = classe.teachings.map(
(teaching: any) => teaching.subjectType.subject,
        );
      }

      const uniqueSubjects = Array.from(
        new Map(
          subjects.map((subject: any) => [subject._id.toString(), subject]),
        ).values(),
      );

      return res.status(200).json(uniqueSubjects);
    } catch (error: any) {
      console.error('Error fetching subjects by class and role:', error.message);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }

}

export default ClasseDetailsService;
