
import {Types, Document } from "mongoose";



export interface IPaymentSharedSubjectLycee extends Document {
   _id :Types.ObjectId;
    studentId: Types.ObjectId;
    sharedSubjectId: Types.ObjectId;
    payementType: string;
    rib: string;
    files: string[];
    status: "pending" | "paid";
    scholarityConfigId: Types.ObjectId;
  }