import { CollegeConfig } from "square/global/models/ScholarityConfig";
import ClasseDetailsService from "../../../services/plans-detude/classe.details.service";
import { ClasseCollege } from "../../models/classe.model";
import { Request, Response } from "express";

const classeDetailsService = new ClasseDetailsService({
    classeModel: ClasseCollege,
    scholarityConfigModel: CollegeConfig,
    scholarityConfigType: "college",
});

export const updateStudentInClasse = async (req: Request, res: Response) => {
    return await classeDetailsService.updateStudentInClasse(req, res);
}
export const getSubjectsByClassByRole =async (req: Request, res: Response) => {
    return await classeDetailsService.getSubjectsByClassByRole(req, res);
}
