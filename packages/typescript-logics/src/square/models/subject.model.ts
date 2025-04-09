import mongoose, { Model } from "mongoose";
import { ISubjectLycee } from "square/lycee/models/PlanDetude/subjecttype";



export type SubjectDocument = ISubjectLycee ;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjectDocument> => {
    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjectDocument>("SubjectLycee", new mongoose.Schema({}, { strict: false }), "subjectLycees");
    }
    return mongoose.connection.model<SubjectDocument>("SubjectCollege", new mongoose.Schema({}, { strict: false }), "SubjectsColleges");
};