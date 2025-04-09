import mongoose, { Model } from "mongoose";
import { SubjectTypeLycee } from "square/Lycee/models/PlanDetude/SubjectType";

export type SubjectTypeDocument = SubjectTypeLycee;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjectTypeDocument> => {
    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjectTypeDocument>("SubjectTypeLycee", new mongoose.Schema({}, { strict: false }), "SubjectTypeLycee");
    }
    return mongoose.connection.model<SubjectTypeDocument>("SubjectTypeCollege", new mongoose.Schema({}, { strict: false }), "SubjectTypeCollege");
};
