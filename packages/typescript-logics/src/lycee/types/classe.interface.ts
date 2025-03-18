import { Document, Types } from "mongoose";
export interface IClasse extends Document {
    id: Types.ObjectId;
    name: string;
    parcour: Types.ObjectId;
    abilityMaximum: number;
    periode: Types.ObjectId;
    level: Types.ObjectId;
    section: Types.ObjectId;
    students: Types.ObjectId[];
    scholarityConfigId: Types.ObjectId;
    teachings: Types.ObjectId[];
    instructors: Types.ObjectId[];
    groupNumber: number;
    avaibility: Types.ObjectId[];
}