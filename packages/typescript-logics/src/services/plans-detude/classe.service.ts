 // src/college/services/ClasseService.ts
import { Request, Response } from "express";
import { Model } from "mongoose";
import { ClasseModelType, ScholarityConfigModelType } from "../types/classe.service.types";
import { ClasseHelper } from "../../helper/classe.helper";
import { getTeachingModel, TeachingDocument } from "../../square/models/teaching.model";
import { IClasseForm } from "../../types/forms/classe.interface";
import { IClasseCollege } from "../../college/models/classe.model";
import { IClasseLycee } from "../../lycee/models/classe.model";
import { PaginationAndUserRequest, PaginationRequest } from "../../types/pagination";
import { getUserModel, UserDocument } from "../../square/models/user.model";
import { Types } from "mongoose";
import { TeachingCollege } from "square/College/models/PlanDetude/Teaching";
import { TeachingLycee } from "square/Lycee/models/PlanDetude/Teaching";
import { SubjectTypeLycee } from "square/lycee/models/PlanDetude/SubjectType";
import { SubjectTypeCollegeModel } from "square/college/models/PlanDetude/SubjectType";
import { ISubjectType } from "../../types/forms/subjectType.interface";

class ClasseService<T extends string> {
    private readonly classeHelper: ClasseHelper<T>;
    private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    private readonly classeModel: Model<ClasseModelType<T>>;
    private readonly scholarityConfigType: T;
    private readonly teachingModel: Model<TeachingDocument>;
    private readonly userModel: Model<UserDocument>;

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
            this.scholarityConfigType 
        );
        this.classeModel = classeModel;
        this.scholarityConfigModel = scholarityConfigModel;
        this.teachingModel = getTeachingModel(this.scholarityConfigType);
        this.userModel = getUserModel();
    }
    public async createClasse(
        req: Request,
        res: Response
    ): Promise<Response<{ message: string; savedClasses: IClasseForm[] }>> {
        const classes = req.body; // Extracting classes data from the request body
        try {
            let scholarityConfigId;
            if (!req.query.scholarityConfigId || typeof req.query.scholarityConfigId !== "string") return res.status(400).json({ message: "scholarityConfigId is required" });
            scholarityConfigId = req.query.scholarityConfigId;

            const classesToInsert = [];
            for (const classe of classes) {
                if (!classe.name) return res.status(400).json({ message: "Name is required" });

                const isClassExist = await this.classeHelper.validateClasseExistence(scholarityConfigId, classe.name);
                if (isClassExist)
                    return res
                        .status(400)
                        .json({ message: `Le nom de la classe "${classe.name}" existe déjà, merci de saisir un autre nom !` });

                if (classe.groupNumber && (classe.groupNumber < 1 || classe.groupNumber > 10))
                    return res.status(400).json({ message: "Le nombre de groupes doit être compris entre 1 et 10" });

                const teachings = await this.classeHelper.saveTeachings(classe.teachings);

                const newClasse = await this.classeHelper.createNewClasse(classe, scholarityConfigId, teachings);

                classesToInsert.push(newClasse);
            }

            const config = await this.scholarityConfigModel.findById(scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarity config is not found" });

            const savedClasses = await this.classeModel.insertMany(classesToInsert);
            config.classes.push(...savedClasses.map((cls) => cls._id));
            await config.save();

            return res.status(201).json({ message: "Classes ajoutées avec succès", savedClasses });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }
    public async getClasses(req: Request, res: Response): Promise<Response<IClasseForm[]>> {
        try {
            const classes = await this.classeModel.find({ scholarityConfigId: req.params.scholarityConfigId });
            return res.status(200).json(classes);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }
    public async getClasseById(req: Request, res: Response): Promise<Response<IClasseForm>> {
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
            })
            if (!classe) return res.status(404).json({ message: "Classe not found" });
            return res.status(200).json(classe);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }

    public async getAllClassesPagination(req: PaginationRequest, res: Response): Promise<Response<any>> {
        const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
        const page = req.pagination?.page ?? 1; // Default to page 1 if pagination is undefined
        const limit = req.pagination?.limit ?? 10; // Default to 10 items per page if limit is undefined
        try {
            // Build the search criteria based on provided parameters
            const searchCriteria = { scholarityConfigId };

            // Find classes based on search criteria with pagination
            const classes = await this.classeModel.find(searchCriteria)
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

    public async updateClasse(req: Request, res: Response): Promise<Response<IClasseForm>> {
        try {
            const classe: IClasseLycee | IClasseCollege | null = await this.classeModel.findById(req.params.id);
            if (!classe) return res.status(404).json({ message: "Classe not found" });
            if (req.body.name && req.body.name === "") return res.status(400).json({ message: "Name is required" });

            const isClasseNameExist = await this.classeHelper.updateClasseName(req.query.scholarityConfigId as string, req.body.name, req.params.classeId);
            if (!isClasseNameExist.success) return res.status(400).json({ message: isClasseNameExist.message });

            await this.classeHelper.updateClasseProperties(classe, req.body);

            return res.status(200).json(classe);
        } catch (error: any) {
            console.log(error);
            return res.status(500).json({ message: error?.message || "Internal Server Error" });
        }
    }
    public async deleteClasse(req: Request, res: Response): Promise<Response<{ message: string }>> {
        try {
            const classe = await this.classeModel.findById(req.params.id);
            if (!classe) return res.status(404).json({ message: "Classe not found" });

            await this.classeHelper.deleteTeachings(classe.teachings);

            const config = await this.scholarityConfigModel.findById(classe.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
            config.classes = config.classes.filter(id => !id.equals(classe._id));
            await config.save();
            await classe.deleteOne();
            return res.status(200).json({ message: "Classe supprimée avec succès" });
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }
    

    public async getClassesByRolePagination(req: PaginationAndUserRequest, res: Response): Promise<Response<any>> {
        const user = req.user;
        const pagination = req.pagination;
        if (!pagination) {
            return res.status(400).json({ message: "Pagination is required" });
        }
        const { scholarityConfigId } = req.params;
        const { name } = req.query;
        const searchCriteria = this.classeHelper.buildSearchCriteria(scholarityConfigId, name as string);
        
        try {
            let userFilter = {};
            if (user?.role === 'instructor') {
                const teachingIds = await this.teachingModel.find({ instructor: user._id }).distinct('_id');
                userFilter = {
                    $or: [
                        { instructors: user._id },
                        { teachings: { $in: teachingIds } }
                    ]
                };
            } else if (user?.role === 'student') {
                userFilter = { students: user._id };
            }
    
            const [classes, totalClasses] = await Promise.all([
                this.classeHelper.fetchClasses(
                    this.classeModel,
                    searchCriteria,
                    pagination,
                    userFilter,
                    user?.role,
                    user?._id.toString()
                ),
                this.classeHelper.countTotalClasses(
                    this.classeModel,
                    searchCriteria,
                    userFilter
                )
            ]);
    
            return res.status(200).json({
                data: classes,
                totalPages: Math.ceil(totalClasses / pagination.limit),
                currentPage: pagination.page,
            });
        } catch (error: any) {
            console.error("Error fetching classes:", error);
            return res.status(500).json({ message: error.message || "Internal Server Error" });
        }
    }
    
    public async getClassesByLevel(
      req: Request,
      res: Response
  ): Promise<Response<IClasseForm[]>> {
      try {
          const { levelId } = req.params;
          if (!levelId) {
              return res.status(400).json({ message: "levelId is required" });
          }

          // Base query for both college and lycee
          const query = this.classeModel.find({ level: levelId });

          // College-specific population
          if (this.scholarityConfigType === 'college') {
              query.populate('periode')
                  .populate('level')
                  .populate('students')
                  .populate('instructors')
                  .populate({
                      path: 'teachings',
                      populate: [
                          { path: 'instructor' },
                          {
                              path: 'subjectType',
                              populate: { path: 'subject' }
                          }
                      ]
                  });
          }
          // Lycee-specific population
          else {
              query.populate('parcour')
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
                              populate: { path: 'subject' }
                          }
                      ]
                  });
          }

          const classes = await query.exec();
          return res.status(200).json(classes);

      } catch (error: unknown) {
          console.error('Error in getClassesByLevel:', error);

          // Proper type checking for the error object
          const errorMessage = error instanceof Error
              ? error.message
              : 'An unknown error occurred';

          return res.status(500).json({
              message: "Internal Server Error",
              error: errorMessage,
              configType: this.scholarityConfigType
          });
      }
    }
    public async getStudentsByClasse(
        req: Request,
        res: Response
    ): Promise<Response<any>> {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({ message: "Class ID is required" });
            }
            const classe = await this.classeModel.findById(id)
                .populate({
                    path: 'students',
                    select: '_id firstName lastName email etat',
                    options: { sort: { firstName: 1 } }
                });

            if (!classe) {
                return res.status(404).json({ message: "Class not found" });
            }

            return res.status(200).json({
                classId: classe._id,
                className: classe.name,
                students: classe.students || []
            });

        } catch (error: unknown) {
            console.error("Error fetching students by class:", error);

            const errorMessage = error instanceof Error
                ? error.message
                : "An unknown error occurred";

            return res.status(500).json({
                message: "Failed to fetch students",
                error: errorMessage
            });
        }
    }

    public async getUsersByClasseId(req: Request, res: Response): Promise<Response<any>> {
        try {
            const { facilityId, classeId } = req.params;
            console.log(`Fetching students for facility ${facilityId} and class ${classeId}`);
    
            const classeExists = await this.classeModel.exists({ _id: classeId });
            if (!classeExists) {
                console.log('Class not found');
                return res.status(404).json({ success: false, message: "Class not found" });
            }
    
            const populatedClass = await this.classeModel.findById(classeId)
                .populate({
                    path: 'students',
                    select: '_id firstName lastName email imageUrl statusP',
                    match: { statusP: 'active' }
                })
                .lean(); 
            if (!populatedClass) {
                console.log('Class not found after populate');
                return res.status(404).json({ success: false, message: "Class not found" });
            }
    
            const studentsWithoutClasse = await this.userModel.find({
                facility: new Types.ObjectId(facilityId),
                classe: { $ne: classeId },
                role: 'student',
                etat: 'active'
            })
            .select('_id firstName lastName email imageUrl etat')
            .sort({ firstName: 1 })
            .lean(); 
    
            console.log('Students in class:', populatedClass.students);
            console.log('Students without class:', studentsWithoutClasse);
    
            return res.status(200).json({
                success: true,
                data: {
                    studentsInClass: populatedClass.students || [], 
                    studentsWithoutClass: studentsWithoutClasse
                }
            });
        } catch (error) {
            console.error("Error in getUsersByClasseId:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch users",
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }

    public async getSubjectTypesByClassAndInstructor(
        req: Request,
        res: Response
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
            const classe = await this.classeModel.findById(classId)
                .populate<{ teachings: PopulatedTeaching[] }>({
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
                        }
                    ]
                });
    
            if (!classe) {
                return res.status(404).json({ message: 'Class not found' });
            }
    
            // Filter teachings to only include those with the specified instructor
            const instructorTeachings = classe.teachings.filter(teaching => 
                teaching.instructor._id.toString() === instructorId
            );
    
            // Extract the subjectTypes from the filtered teachings
            const subjectTypes = instructorTeachings.map(teaching => teaching.subjectType);
    
            return res.status(200).json(subjectTypes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
    }
}

export default ClasseService;
