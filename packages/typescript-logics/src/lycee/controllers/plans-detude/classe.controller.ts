import { Request, Response } from "express";
import { LyceeConfig } from "square/global/models/ScholarityConfig";
import ClasseService from "../../../services/plans-detude/classe.service";
import { ClasseLycee } from "../../models/classe.model";

const classeService = new ClasseService({
    classeModel: ClasseLycee,
    scholarityConfigModel: LyceeConfig,
    scholarityConfigType: "lycee",
});

export const addClasse = async (req: Request, res: Response) => {
    return await classeService.createClasse(req, res);
}