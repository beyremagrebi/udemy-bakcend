// src/college/services/ClasseService.ts
import { Request, Response } from "express";
import { Model } from "mongoose";
import { ClasseModelType, ScholarityConfigModelType } from "../types/classe.service.types";
import { ClasseHelper } from "../../helper/classe.helper";
import { getTeachingModel } from "../../square/models/teaching.model";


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
    ): Promise<Response<{ message: string; savedClasses: any[] }>> {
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
}

export default ClasseService;
