import { model, models, Schema } from "mongoose";
import { IBaseClasse } from "../../base/classe";

// Define the Lycee-specific fields in a separate interface
export interface IClasseLycee extends IBaseClasse {
    parcour: Schema.Types.ObjectId;
    periode: Schema.Types.ObjectId;
    level: Schema.Types.ObjectId;
    section: Schema.Types.ObjectId;
}

// Define the schema for Lycee
const classeLyceeSchema = new Schema<IClasseLycee>({
    name: { type: String, required: true },
    parcour: { type: Schema.Types.ObjectId, ref: "ParcourLycee" },
    abilityMaximum: { type: Number },
    periode: { type: Schema.Types.ObjectId, ref: "PeriodLycee" },
    level: { type: Schema.Types.ObjectId, ref: "LevelLycee" },
    section: { type: Schema.Types.ObjectId, ref: "SectionLycee" },
    students: [{ type: Schema.Types.ObjectId, ref: "User" }],
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    teachings: [{ type: Schema.Types.ObjectId, ref: "TeachingLycee" }],
    instructors: [{ type: Schema.Types.ObjectId, ref: "User" }],
    groupNumber: { type: Number },
    avaibility: [{ type: Schema.Types.ObjectId, ref: "SessionFaculty" }],
});

// Export the model
export const ClasseLycee = models?.ClasseLycee || model<IClasseLycee>('ClasseLycee', classeLyceeSchema);
