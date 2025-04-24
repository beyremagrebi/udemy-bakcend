// src/college/helpers/ClasseHelper.ts
import mongoose, { Model, Types } from "mongoose";
import { ClasseModelType } from "../services/types/classe.service.types";
import { IClasseForm, ITeachingForm } from "../types/forms/classe.interface";
import { TeachingDocument } from "../square/models/teaching.model";
import { IClasseLycee } from "../lycee/models/classe.model";
import { IClasseCollege } from "../college/models/classe.model";

export class ClasseHelper<T extends string> {
    private readonly classeModel: Model<ClasseModelType<T>>;
    private readonly teachingModel: Model<TeachingDocument>;
    private readonly scholarityConfigType: T; 

    constructor(
        classeModel: Model<ClasseModelType<T>>, 
        getTeachingModel: () => Model<TeachingDocument>,
        scholarityConfigType: T // Add this parameter
    ) {
        this.classeModel = classeModel;
        this.teachingModel = getTeachingModel();
        this.scholarityConfigType = scholarityConfigType; // Initialize it
    }

    public async validateClasseExistence(scholarityConfigId: string, classeName: string): Promise<boolean> {
        const existingClasseName = new Set(
            (await this.classeModel.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase())
        );
        return existingClasseName.has(classeName.toLowerCase());
    }

    public async deleteTeachings(teachings: Types.ObjectId[]): Promise<void> {
        await this.teachingModel.deleteMany({ _id: { $in: teachings } });
    }
    public async saveTeachings(teachingData: ITeachingForm[]): Promise<string[]> {
        const teachings = [];
        for (const teaching of teachingData) {
            if (!teaching.instructor || !teaching.subjectType) throw new Error("Instructor and Subject type are required");

            const newTeaching = new this.teachingModel({
                instructor: teaching.instructor,
                subjectType: teaching.subjectType,
            });
            await newTeaching.save();
            teachings.push(newTeaching._id);
        }
        return teachings;
    }

    public async createNewClasse(classeData: IClasseForm, scholarityConfigId: string, teachings: string[]): Promise<IClasseForm> {
        const newClasse = new this.classeModel({
            name: classeData.name,
            parcour: classeData.parcour,
            level: classeData.level,
            section: classeData.section,
            abilityMaximum: classeData.abilityMaximum,
            scholarityConfigId: scholarityConfigId,
            periode: classeData.periode,
            teachings: teachings,
            groupNumber: classeData.groupNumber,
        });

        return newClasse.toObject() as unknown as IClasseForm;
    }

    private async checkDublicateClasseName(scholarityConfigId: string, classeName: string, classeId: string): Promise<{ success: boolean; message?: string }> {
        try {
            let duplicateNameFound = false; // Flag to track duplicate class names
            // Finding other classes with the same scholarityConfigId to check for duplicate names
            const otherClasses = await this.classeModel.find({ scholarityConfigId: scholarityConfigId });
            otherClasses.forEach((cls) => {
                if (cls.name.toLowerCase() === classeName.toLowerCase() && cls._id.toString() !== classeId) duplicateNameFound = true;
            });
            if (duplicateNameFound) return { success: false, message: `Le nom de la classe "${classeName}" existe dejà, merci de saisir un autre nom !` };
            return { success: true };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }
    public async updateClasseName(scholarityConfigId: string, classeName: string, classeId: string): Promise<{ success: boolean; message?: string }> {
        return this.checkDublicateClasseName(scholarityConfigId, classeName, classeId);
    }

    public async updateClasseProperties(classe: IClasseLycee | IClasseCollege, body: any): Promise<void> {
        classe.name = body.name;
        if ("parcour" in classe && body.parcour && body.parcour !== classe.parcour) classe.parcour = body.parcour;
        if ("section" in classe && body.section && body.section !== classe.section) classe.section = body.section;
        if ("level" in classe && body.level && body.level !== classe.level) classe.level = body.level;
        if (body.teachings && Array.isArray(body.teachings) && body.teachings.length > 0) {
            await this.deleteTeachings(classe.teachings);
            // Convert string IDs to ObjectIds
            const teachings = body.teachings.map((teaching: ITeachingForm) => ({
                instructor: new mongoose.Types.ObjectId(teaching.instructor),
                subjectType: new mongoose.Types.ObjectId(teaching.subjectType)
            }));
            const savedTeachings = await this.saveTeachings(teachings);
            classe.teachings = savedTeachings.map(id => new mongoose.Types.ObjectId(id));
        } else {
            await this.deleteTeachings(classe.teachings);
            classe.teachings = [];
        }
        if (body.periode && body.periode !== classe.periode) classe.periode = body.periode;
        classe.abilityMaximum = body.abilityMaximum || classe.abilityMaximum;
        if (body.groupNumber !== undefined && (body.groupNumber < 1 || body.groupNumber > 10)) {
            throw new Error("Le nombre de groupes doit être compris entre 1 et 10");
        }
        classe.groupNumber = body.groupNumber !== undefined ? body.groupNumber : classe.groupNumber;
        await classe.save();
    }

    public buildSearchCriteria(scholarityConfigId: string, name?: string): Record<string, any> {
        let criteria: Record<string, any> = { scholarityConfigId };
        if (name) {
            criteria.name = { $regex: `^.*${name}.*`, $options: "i" };
        }
        return criteria;
    }
    public async fetchClasses(
        model: Model<ClasseModelType<T>>,
        searchCriteria: Record<string, any>,
        pagination: { page: number; limit: number },
        userFilter?: any,
        userRole?: string,
        userId?: string
    ) {
        const query = { ...searchCriteria, ...userFilter };
    
        // For instructors, handle teaching filtering
        let teachingsFilter = {};
        if (userRole === 'instructor') {
            teachingsFilter = { instructor: userId };
        }
    
        // Base population options
        const populationOptions: any[] = [
            {
                path: 'teachings',
                match: teachingsFilter,
                populate: [
                    { path: 'instructor' },
                    {
                        path: 'subjectType',
                        populate: { path: 'subject' },
                    },
                ],
            },
            { path: 'periode' },
            { path: 'students' },
            { path: 'instructors' }
        ];
    
        // Add parcour only for lycee
        if (this.scholarityConfigType === 'lycee') {
            populationOptions.push({ path: 'parcour' });
        }
    
        return model.find(query)
            .populate(populationOptions)
            .skip((pagination.page - 1) * pagination.limit)
            .limit(pagination.limit)
            .exec()
            .then(classes => {
                if (userRole === 'instructor') {
                    return classes.filter(classe => classe.teachings.length > 0);
                }
                return classes;
            });
    }

    public async countTotalClasses(model: typeof this.classeModel, searchCriteria: any, userFilter?: any) {
        return model.countDocuments({ ...searchCriteria, ...userFilter });
    }
}
