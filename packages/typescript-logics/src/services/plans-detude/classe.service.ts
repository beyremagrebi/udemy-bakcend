// src/college/services/ClasseService.ts
import { Request, Response } from 'express';
import mongoose, { Model, Types } from 'mongoose';
import { IClasseCollege } from '../../college/models/classe.model';
import { ClasseHelper } from '../../helper/classe.helper';
import { IClasseLycee } from '../../lycee/models/classe.model';
import { FacilityDocument, getFacilityModel } from '../../square/models/facility.model';
import {
  getTeachingModel,
  TeachingDocument,
} from '../../square/models/teaching.model';
import { getUserModel, UserDocument } from '../../square/models/user.model';
import { IClasseForm } from '../../types/forms/classe.interface';
import { ISubjectType } from '../../types/forms/subjectType.interface';
import { PaginationAndUserRequest, PaginationRequest } from '../../types/pagination';
import {
  ClasseModelType,
  ScholarityConfigModelType,
} from '../types/classe.service.types';

class ClasseService<T extends string> {
  private readonly classeHelper: ClasseHelper<T>;
  private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly scholarityConfigType: T;
  private readonly teachingModel: Model<TeachingDocument>;
  private readonly userModel: Model<UserDocument>;
  private readonly facilityModel: Model<FacilityDocument>;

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
    this.classeHelper = new ClasseHelper<T>(
      classeModel,
      () => getTeachingModel(this.scholarityConfigType),
      this.scholarityConfigType,
    );
    this.classeModel = classeModel;
    this.scholarityConfigModel = scholarityConfigModel;
    this.teachingModel = getTeachingModel(this.scholarityConfigType);
    this.userModel = getUserModel();
    this.facilityModel = getFacilityModel();
  }
  public async createClasse(
    req: Request,
    res: Response,
  ): Promise<Response<{ message: string; savedClasses: IClasseForm[] }>> {
    const classes = req.body; // Extracting classes data from the request body
    try {
      let scholarityConfigId;
      if (
        !req.query.scholarityConfigId ||
        typeof req.query.scholarityConfigId !== 'string'
      )
        return res.status(400).json({ message: 'scholarityConfigId is required' });
      scholarityConfigId = req.query.scholarityConfigId;

      const classesToInsert = [];
      for (const classe of classes) {
        if (!classe.name)
          return res.status(400).json({ message: 'Name is required' });

        const isClassExist = await this.classeHelper.validateClasseExistence(
          scholarityConfigId,
          classe.name,
        );
        if (isClassExist)
          return res.status(400).json({
            message: `Le nom de la classe "${classe.name}" existe déjà, merci de saisir un autre nom !`,
          });

        if (
          classe.groupNumber &&
          (classe.groupNumber < 1 || classe.groupNumber > 10)
        )
          return res.status(400).json({
            message: 'Le nombre de groupes doit être compris entre 1 et 10',
          });

        const teachings = await this.classeHelper.saveTeachings(classe.teachings);

        const newClasse = await this.classeHelper.createNewClasse(
          classe,
          scholarityConfigId,
          teachings,
        );

        classesToInsert.push(newClasse);
      }

      const config = await this.scholarityConfigModel.findById(scholarityConfigId);
      if (!config)
        return res.status(404).json({ message: 'Scholarity config is not found' });

      const savedClasses = await this.classeModel.insertMany(classesToInsert);
      config.classes.push(...savedClasses.map((cls) => cls._id));
      await config.save();

      return res
        .status(201)
        .json({ message: 'Classes ajoutées avec succès', savedClasses });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }
  public async getClasses(
    req: Request,
    res: Response,
  ): Promise<Response<IClasseForm[]>> {
    try {
      const classes = await this.classeModel.find({
        scholarityConfigId: req.params.scholarityConfigId,
      });
      console.log("classes",classes)
      return res.status(200).json(classes);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }
  public async getClasseById(
    req: Request,
    res: Response,
  ): Promise<Response<IClasseForm>> {
    try {
      const classe = await this.classeModel.findById(req.params.id).populate({
        path: 'teachings',
        populate: [
          { path: 'instructor' },
          {
            path: 'subjectType',
            populate: { path: 'subject' },
          },
        ],
      });
      if (!classe) return res.status(404).json({ message: 'Classe not found' });
      return res.status(200).json(classe);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  public async getAllClassesPagination(
    req: PaginationRequest,
    res: Response,
  ): Promise<Response<any>> {
    const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
    const page = req.pagination?.page ?? 1; // Default to page 1 if pagination is undefined
    const limit = req.pagination?.limit ?? 10; // Default to 10 items per page if limit is undefined
    try {
      // Build the search criteria based on provided parameters
      const searchCriteria = { scholarityConfigId };

      // Find classes based on search criteria with pagination
      const classes = await this.classeModel
        .find(searchCriteria)
        .populate({
          path: 'parcour',
        })
        .populate({
          path: 'teachings',
          populate: [
            { path: 'instructor' },
            {
              path: 'subjectType',
              populate: { path: 'subject' },
            },
          ],
        })
        .populate('periode students instructors')
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalClasses = await this.classeModel.countDocuments(searchCriteria);

      // Send paginated response with total pages and current page info
      return res.status(200).json({
        data: classes || [], // Default to an empty array if no classes are found
        totalPages: Math.ceil(totalClasses / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error); // Log any errors
      return res.status(500).json({ message: 'Internal Server Error' }); // Generic internal server error response
    }
  }

  public async updateClasse(
    req: Request,
    res: Response,
  ): Promise<Response<IClasseForm>> {
    try {
      const classe: IClasseLycee | IClasseCollege | null =
        await this.classeModel.findById(req.params.id);
      if (!classe) return res.status(404).json({ message: 'Classe not found' });
      if (req.body.name && req.body.name === '')
        return res.status(400).json({ message: 'Name is required' });

      const isClasseNameExist = await this.classeHelper.updateClasseName(
        req.query.scholarityConfigId as string,
        req.body.name,
        req.params.classeId,
      );
      if (!isClasseNameExist.success)
        return res.status(400).json({ message: isClasseNameExist.message });

      await this.classeHelper.updateClasseProperties(classe, req.body);

      return res.status(200).json(classe);
    } catch (error: any) {
      console.log(error);
      return res
        .status(500)
        .json({ message: error?.message || 'Internal Server Error' });
    }
  }
  public async deleteClasse(
    req: Request,
    res: Response,
  ): Promise<Response<{ message: string }>> {
    try {
      const classe = await this.classeModel.findById(req.params.id);
      if (!classe) return res.status(404).json({ message: 'Classe not found' });

      await this.classeHelper.deleteTeachings(classe.teachings);

      const config = await this.scholarityConfigModel.findById(
        classe.scholarityConfigId,
      );
      if (!config)
        return res.status(404).json({ message: 'Scholarity config is not found' });
      config.classes = config.classes.filter((id) => !id.equals(classe._id));
      await config.save();
      await classe.deleteOne();
      return res.status(200).json({ message: 'Classe supprimée avec succès' });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }

  public async getClassesByRolePagination(
    req: PaginationAndUserRequest,
    res: Response,
  ): Promise<Response<any>> {
    const user = req.user;

    const pagination = req.pagination;
    const { name, nbrStudents, coursesCount } = req.query;
    if (!pagination) {
      return res.status(400).json({ message: 'Pagination is required' });
    }
    const { scholarityConfigId } = req.params;
    const searchCriteria = this.classeHelper.buildSearchCriteria(
      scholarityConfigId,
      name as string,
    );

    try {
       // Add number of students filter if provided
    if (nbrStudents) {
      switch (nbrStudents) {
        case 'less20':
          searchCriteria.$expr = { $lt: [{ $size: "$students" }, 20] };
          break;
        case '20to50':
          searchCriteria.$expr = { 
            $and: [
              { $gte: [{ $size: "$students" }, 20] },
              { $lte: [{ $size: "$students" }, 50] }
            ]
          };
          break;
        case 'more50':
          searchCriteria.$expr = { $gt: [{ $size: "$students" }, 50] };
          break;
      }
    }

    // Add course count filter if provided
    if (coursesCount) {
      // First get all classes that match other criteria
      let baseQuery = this.classeModel.find(searchCriteria);

      // Then filter by course count in memory
      let allClasses = await baseQuery.lean();
      
      const filteredClasses = allClasses.filter(classe => {
          // Calculate total teachings (courses)
          const totalCourses = classe.teachings?.length || 0;

          // Apply filter based on coursesCount parameter
          switch (coursesCount) {
              case 'less5':
                  return totalCourses < 5;
              case '5to10':
                  return totalCourses >= 5 && totalCourses <= 10;
              case 'more10':
                  return totalCourses > 10;
              default:
                  return true;
          }
      });

      // Get just the IDs for pagination
      const filteredClassIds = filteredClasses.map(c => c._id);
      
      // Update search criteria to only include these IDs
      searchCriteria._id = { $in: filteredClassIds };
    }
      let userFilter = {};
      if (user?.role === 'instructor') {
        // Make sure teachingModel is the correct model (TeachingCollege in this case)
        const teachingIds = await this.teachingModel
          .find({ instructor: new mongoose.Types.ObjectId(user._id) })
          .distinct('_id')
          .exec();
      
        userFilter = {
          $or: [
            { instructors: new mongoose.Types.ObjectId(user._id) },
            { teachings: { $in: teachingIds } }
          ]
        };
      }else if (user?.role === 'student') {
        userFilter = { students: user._id };
      }

      const [classes, totalClasses] = await Promise.all([
        this.classeHelper.fetchClasses(
          this.classeModel,
          searchCriteria,
          pagination,
          userFilter,
          user?.role,
          user?._id.toString(),
        ),
        this.classeHelper.countTotalClasses(
          this.classeModel,
          searchCriteria,
          userFilter,
        ),
      ]);

      return res.status(200).json({
        data: classes,
        totalPages: Math.ceil(totalClasses / pagination.limit),
        currentPage: pagination.page,
      });
    } catch (error: any) {
      console.error('Error fetching classes:', error);
      return res
        .status(500)
        .json({ message: error.message || 'Internal Server Error' });
    }
  }

  public async getClassesByLevel(
    req: Request,
    res: Response,
  ): Promise<Response<IClasseForm[]>> {
    try {
      const { levelId } = req.params;
      const { nbrStudents, coursesCount,search, parcourId, subjectId, instructorId } = req.query; // Add new filter parameters
      
      if (!levelId) {
        return res.status(400).json({ message: 'levelId is required' });
      }
  
      // Base query with initial filter
      let query = this.classeModel.find({ level: levelId });
      // Add name filter if provided
    if (search && typeof search === 'string') {
      query.where('name').regex(new RegExp(search, 'i')); // Case-insensitive regex search
    }
 // Add parcour filter if provided
    if (parcourId) {
     query.where('parcour').equals(parcourId);
    }
    // Gestion des filtres complexes
    if (subjectId || instructorId) {
      const teachingFilter: any = {};
      
      if (subjectId) {
        teachingFilter['subjectType.subject'] = subjectId;
      }
      
      if (instructorId) {
        teachingFilter['instructor'] = instructorId;
      }

      const teachings = await this.teachingModel.find(teachingFilter);
      query.where('teachings').in(teachings.map(t => t._id));
    }

      if (nbrStudents) {
        switch (nbrStudents) {
          case 'less20':
            query.find({
              $expr: { $lt: [{ $size: "$students" }, 20] }
            });
            break;
          case '20to50':
            query.find({
              $expr: {
                $and: [
                  { $gte: [{ $size: "$students" }, 20] },
                  { $lte: [{ $size: "$students" }, 50] }
                ]
              }
            });
            break;
          case 'more50':
            query.find({
              $expr: { $gt: [{ $size: "$students" }, 50] }
            });
            break;
        }
      }
      
      // Execute initial query to get filtered classes
      let classes = await query.lean().exec();
  
      // Apply coursesCount filter in memory if provided
      if (coursesCount) {
        classes = classes.filter(classe => {
          // Calculate total courses based on scholarityConfigType
          let totalCourses = 0;
          
          if (this.scholarityConfigType === 'college') {
            // For college, count teachings
            totalCourses = classe.teachings?.length || 0;
          } else {
            // For lycee, count teachings or use appropriate field
            totalCourses = classe.teachings?.length || 0;
            // If you have a different structure for lycee, adjust here
          }
  
          // Apply filter based on coursesCount parameter
          switch (coursesCount) {
            case 'less5':
              return totalCourses < 5;
            case '5to10':
              return totalCourses >= 5 && totalCourses <= 10;
            case 'more10':
              return totalCourses > 10;
            default:
              return true;
          }
        });
      }
  
      // Now create a new query for the final filtered classes with population
      const finalQuery = this.classeModel.find({ 
        _id: { $in: classes.map(c => c._id) },
        level: levelId 
      });
  
      // College-specific population
      if (this.scholarityConfigType === 'college') {
        finalQuery
          .populate('periode')
          .populate('level')
          .populate('students')
          .populate('instructors')
          .populate({
            path: 'teachings',
            populate: [
              { path: 'instructor' },
              {
                path: 'subjectType',
                populate: { path: 'subject' },
              },
            ],
          });
      }
      // Lycee-specific population
      else {
        finalQuery
          .populate('parcour')
          .populate('section')
          .populate('periode')
          .populate('level')
          .populate('students')
          .populate('instructors')
          .populate({
            path: 'teachings',
            populate: [
              { path: 'instructor' },
              {
                path: 'subjectType',
                populate: { path: 'subject' },
              },
            ],
          });
      }
  
      const finalClasses = await finalQuery.exec();
      return res.status(200).json(finalClasses);
      
    } catch (error: unknown) {
      console.error('Error in getClassesByLevel:', error);
  
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred';
  
      return res.status(500).json({
        message: 'Internal Server Error',
        error: errorMessage,
        configType: this.scholarityConfigType,
      });
    }
  }
  public async getStudentsByClasse(
    req: Request,
    res: Response,
  ): Promise<Response<any>> {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ message: 'Class ID is required' });
      }
      const classe = await this.classeModel.findById(id).populate({
        path: 'students',
        select: '_id firstName lastName email etat imageUrl role',
        options: { sort: { firstName: 1 } },
      });

      if (!classe) {
        return res.status(404).json({ message: 'Class not found' });
      }

      return res.status(200).json({
        classId: classe._id,
        className: classe.name,
        students: classe.students || [],
      });
    } catch (error: unknown) {
      console.error('Error fetching students by class:', error);

      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred';

      return res.status(500).json({
        message: 'Failed to fetch students',
        error: errorMessage,
      });
    }
  }

  public async getUsersByClasseId(
    req: Request,
    res: Response,
  ): Promise<Response<any>> {
    try {
      const { scholarityConfigId, classeId } = req.params;
      
      const classeExists = await this.classeModel.exists({ _id: classeId });
      if (!classeExists) {
        return res.status(404).json({ success: false, message: 'Class not found' });
      }

      const populatedClass = await this.classeModel
        .findById(classeId)
        .populate({
          path: 'students',
          select: '_id firstName lastName email imageUrl etat',
          match: { etat: 'active' },
        })
        .lean();

      if (!populatedClass) {
        return res.status(404).json({ success: false, message: 'Class not found' });
      }
      const students = await this.userModel.find({ role: 'student' });
  
      const classes = await this.classeModel.find({ scholarityConfig: scholarityConfigId });
  
      const assignedStudentIds = new Set<string>();
      classes.forEach(classe => {
        classe.students.forEach(studentId => assignedStudentIds.add(studentId.toString()));
      });
  
      const studentsWithoutClasse = students.filter(student => !assignedStudentIds.has(student._id.toString()));

      // Ensure no duplicates between studentsInClass and studentsWithoutClass
      const studentsInClass = populatedClass.students || [];
      const uniqueStudentsWithoutClass = studentsWithoutClasse.filter(
        (student) => !studentsInClass.some((s) => s._id.toString() === student._id.toString())
      );

      return res.status(200).json({
        success: true,
        data: {
          studentsInClass,
          studentsWithoutClass: uniqueStudentsWithoutClass,
        },
      });
    } catch (error) {
      console.error('Error in getUsersByClasseId:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch users',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
  
  public async getStudentsByClasseId(
    req: Request,
    res: Response,
  ): Promise<Response<any>> {
    try {
      const { classeId, facilityId } = req.params;
  
      if (!facilityId) {
        return res.status(400).json({ success: false, message: 'Facility ID is required' });
      }
  
      const facility = await this.facilityModel.findById(facilityId);
      if (!facility || !facility.users || facility.users.length === 0) {
        return res.status(404).json({ success: false, message: 'Facility or users not found' });
      }
  
      const classe = await this.classeModel.findById(classeId);
      if (!classe) {
        return res.status(404).json({ success: false, message: 'Classe not found' });
      }
  
      // Charger les utilisateurs complets
      const users = await this.userModel.find({ _id: { $in: facility.users } });
  
      // Ici on fixe 'student' comme rôle cible. Modifie si besoin
      const targetRole = 'student';
  
      const studentsInClasse = users.filter((user) => {
        return (
          user.role === targetRole &&
          user.classe &&
          user.classe.toString() === classe._id.toString()
        );
      });
  
      const studentsNotInClasse = users.filter((user) => {
        return (
          user.role === targetRole &&
          (!user.classe || user.classe.toString() !== classe._id.toString())
        );
      });
  
      return res.status(200).json({
        studentInSpecificClasse: studentsInClasse,
        studentsWithoutClasse: studentsNotInClasse,
      });
    } catch (error) {
      console.error('Error in getUsersByClasseId:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch users',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
  public async getSubjectTypesByClassAndInstructor(
    req: Request,
    res: Response,
  ): Promise<Response<any>> {
    try {
      const { classId, instructorId } = req.params;

      // Define the type for populated teaching
      type PopulatedTeaching = {
        instructor: UserDocument;
        subjectType: ISubjectType;
        _id: Types.ObjectId;
      };

      // Find the class and populate the necessary fields
      const classe = await this.classeModel
        .findById(classId)
        .populate<{ teachings: PopulatedTeaching[] }>({
          path: 'teachings',
          populate: [
            { path: 'instructor' },
            {
              path: 'subjectType',
              populate: {
                path: 'subject',
                populate: {
                  path: 'types',
                },
              },
            },
          ],
        });

      if (!classe) {
        return res.status(404).json({ message: 'Class not found' });
      }

      // Filter teachings to only include those with the specified instructor
      const instructorTeachings = classe.teachings.filter(
        (teaching) => teaching.instructor._id.toString() === instructorId,
      );

      // Extract the subjectTypes from the filtered teachings
      const subjectTypes = instructorTeachings.map(
        (teaching) => teaching.subjectType,
      );

      return res.status(200).json(subjectTypes);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }
  public async getStudentsWithoutClasse(
    req: Request,
    res: Response,
  ): Promise<Response | void> {
    try {
      const { scholarityConfigId } = req.params;
  
      const students = await this.userModel.find({ role: 'student' });
  
      const classes = await this.classeModel.find({ scholarityConfig: scholarityConfigId });
  
      const assignedStudentIds = new Set<string>();
      classes.forEach(classe => {
        classe.students.forEach(studentId => assignedStudentIds.add(studentId.toString()));
      });
  
      const studentsWithoutClasse = students.filter(student => !assignedStudentIds.has(student._id.toString()));
  
      return res.status(200).json(studentsWithoutClasse);
    } catch (error) {
      return res.status(500).json({ message: "Internal server error", error });
    }
  }
}

export default ClasseService;
