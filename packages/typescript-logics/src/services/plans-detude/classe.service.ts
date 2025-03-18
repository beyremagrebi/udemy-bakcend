// src/college/services/ClasseService.ts
import { Request, Response } from "express";
import { Model } from "mongoose";
import { ClasseModelType, ScholarityConfigModelType } from "../types/classe.service.types";
import { ClasseHelper } from "../../helper/classe.helper";
import { getTeachingModel } from "../../square/models/teaching.model";
import { IClasseForm } from "../../types/forms/classe.interface";
import { IClasseCollege } from "../../college/models/classe.model";
import { IClasseLycee } from "../../lycee/models/classe.model";


class ClasseService<T extends string> {
    private readonly classeHelper: ClasseHelper<T>;
    private readonly scholarityConfigModel: Model<ScholarityConfigModelType<T>>;
    private readonly classeModel: Model<ClasseModelType<T>>;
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
        this.classeHelper = new ClasseHelper<T>(classeModel, () => getTeachingModel(this.scholarityConfigType));
        this.classeModel = classeModel;
        this.scholarityConfigModel = scholarityConfigModel;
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
            const classe = await this.classeModel.findById(req.params.id);
            if (!classe) return res.status(404).json({ message: "Classe not found" });
            return res.status(200).json(classe);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ message: "Internal Server Error" });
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
}

export default ClasseService;
