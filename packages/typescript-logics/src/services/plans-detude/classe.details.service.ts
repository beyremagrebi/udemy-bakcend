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
}

export default ClasseDetailsService;