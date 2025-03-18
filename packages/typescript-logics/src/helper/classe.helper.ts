// src/college/helpers/ClasseHelper.ts
import { Model } from "mongoose";
import { ClasseModelType } from "../services/types/classe.service.types";
import { IClasseForm, ITeachingForm } from "../types/forms/classe.interface";
import { TeachingDocument } from "../square/models/teaching.model";

export class ClasseHelper<T extends string> {
    private readonly classeModel: Model<ClasseModelType<T>>;
    private readonly teachingModel: Model<TeachingDocument>;

    constructor(classeModel: Model<ClasseModelType<T>>, getTeachingModel: () => Model<TeachingDocument>) {
        this.classeModel = classeModel;
        this.teachingModel = getTeachingModel();
    }

    public async validateClasseExistence(scholarityConfigId: string, classeName: string): Promise<boolean> {
        const existingClasseName = new Set(
            (await this.classeModel.find({ scholarityConfigId })).map((cls) => cls.name.toLowerCase())
        );
        return existingClasseName.has(classeName.toLowerCase());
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
}
