import mongoose, { Model } from "mongoose";
import { SubjectTypeLycee } from "square/Lycee/models/PlanDetude/SubjectType";

export type SubjectTypeDocument = typeof SubjectTypeLycee;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjectTypeDocument> => {

    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjectTypeDocument>("SubjectTypeLycee", new mongoose.Schema({}, { strict: false }), "subjectTypeLycees");
    }
    return mongoose.connection.model<SubjectTypeDocument>("SubjectTypeCollege", new mongoose.Schema({}, { strict: false }), "SubjectTypeCollege");
};
