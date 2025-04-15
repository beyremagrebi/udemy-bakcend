import mongoose, { Model } from "mongoose";
import { SubjectTypeLyceee } from "square/lycee/models/PlanDetude/SubjectType";


export type SubjecttypeDocument = SubjectTypeLyceee;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjecttypeDocument> => {
    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjecttypeDocument>("SubjectTypeLycee", new mongoose.Schema({}, { strict: false }), "SubjectTypesLycee");
    }
    return mongoose.connection.model<SubjecttypeDocument>("SubjectTypeCollege", new mongoose.Schema({}, { strict: false }), "SubjectTypesCollege");
};