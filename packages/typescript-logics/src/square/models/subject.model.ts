import mongoose, { Model } from "mongoose";

import {SubjectTypeLyceee} from "square/lycee/models/PlanDetude/SubjectType"

export type SubjectDocument = SubjectTypeLyceee ;

export const getSubjectTypeModel = (scholarityType: string): Model<SubjectDocument> => {
    if (scholarityType === "lycee") {
        return mongoose.connection.model<SubjectDocument>("SubjectLycee", new mongoose.Schema({}, { strict: false }), "subjectLycees");
    }
    return mongoose.connection.model<SubjectDocument>("SubjectCollege", new mongoose.Schema({}, { strict: false }), "SubjectsColleges");
};