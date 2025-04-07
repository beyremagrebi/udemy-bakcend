import mongoose, { Model } from "mongoose";
import { SubjectTypeLycee } from "square/College/models/PlanDetude/parametre/subjecttype";


export type SubjecttypeDocument = SubjectTypeLycee;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjecttypeDocument> => {
    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjecttypeDocument>("SubjectTypeLycee", new mongoose.Schema({}, { strict: false }), "SubjectTypesLycee");
    }
    return mongoose.connection.model<SubjecttypeDocument>("SubjectTypeCollege", new mongoose.Schema({}, { strict: false }), "SubjectTypesCollege");
};