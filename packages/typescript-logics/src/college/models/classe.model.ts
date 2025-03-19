import { model, models, Schema } from "mongoose";
import { IBaseClasse } from "../../base/classe";

// Define the Lycee-specific fields in a separate interface
export interface IClasseCollege extends IBaseClasse {
    periode: Schema.Types.ObjectId;
    level: Schema.Types.ObjectId;
}

// Define the schema for Lycee
const classeCollegeSchema = new Schema<IClasseCollege>({
    name: { type: String, required: true },
    abilityMaximum: { type: Number },
    periode: { type: Schema.Types.ObjectId, ref: "PeriodCollege" },
    level: { type: Schema.Types.ObjectId, ref: "LevelCollege" },
    students: [{ type: Schema.Types.ObjectId, ref: "User" }],
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    teachings: [{ type: Schema.Types.ObjectId, ref: "TeachingCollege" }],
    instructors: [{ type: Schema.Types.ObjectId, ref: "User" }],
    groupNumber: { type: Number },
    avaibility: [{ type: Schema.Types.ObjectId, ref: "SessionFaculty" }],
});

// Export the model
export const ClasseCollege = models?.ClasseCollege || model<IClasseCollege>('ClasseCollege', classeCollegeSchema);
