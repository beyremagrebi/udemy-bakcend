
import {Types, Document } from "mongoose";



export interface IPaymentSharedSubjectCollege extends Document {
    studentId: Types.ObjectId;
    sharedSubjectId: Types.ObjectId;
    payementType: string;
    rib: string;
    files: string[];
    status: "pending" | "paid";
    scholarityConfigId: Types.ObjectId;
  }