import { Types, Document } from "mongoose";

// Define a base interface for shared fields
export interface IBaseClasse extends Document {
  _id: Types.ObjectId;
    name: string;
    abilityMaximum?: number;
    students: Types.ObjectId[];
    scholarityConfigId: Types.ObjectId;
    teachings: Types.ObjectId[];
    instructors: Types.ObjectId[];
    groupNumber?: number;
    avaibility: Types.ObjectId[];
}

// Base class with shared fields
export class BaseClasse {
    name: string;
    abilityMaximum?: number;
    students: Types.ObjectId[];
    scholarityConfigId: Types.ObjectId;
    teachings: Types.ObjectId[];
    instructors: Types.ObjectId[];
    groupNumber?: number;
    avaibility: Types.ObjectId[];

    constructor({
        name,
        abilityMaximum,
        students,
        scholarityConfigId,
        teachings,
        instructors,
        groupNumber,
        avaibility,
    }: IBaseClasse) {
        this.name = name;
        this.abilityMaximum = abilityMaximum;
        this.students = students;
        this.scholarityConfigId = scholarityConfigId;
        this.teachings = teachings;
        this.instructors = instructors;
        this.groupNumber = groupNumber;
        this.avaibility = avaibility;
    }

    // Add shared methods, for example, a utility function for calculating max students
    getMaxStudents(): number | undefined {
        return this.abilityMaximum;
    }
}
