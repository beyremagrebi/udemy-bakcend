import { LyceeConfig } from "square/global/models/ScholarityConfig";
import ClasseDetailsService from "../../../services/plans-detude/classe.details.service";
import { ClasseLycee } from "../../models/classe.model";
import { Request, Response } from "express";

const classeDetailsService = new ClasseDetailsService({
    classeModel: ClasseLycee,
    scholarityConfigModel: LyceeConfig,
    scholarityConfigType: "lycee",
});

export const updateStudentInClasse = async (req: Request, res: Response) => {
    return await classeDetailsService.updateStudentInClasse(req, res);
}
export const getSubjectsByClassByRole =async (req: Request, res: Response) => {
    return await classeDetailsService.getSubjectsByClassByRole(req, res);
}
