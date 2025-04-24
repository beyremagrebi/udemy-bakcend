
import { Schema, model, Types } from "mongoose";
import { IPaymentSharedSubjectLycee } from "../types/paymentSharedSubject.interface";





const paymentSharedSubjectSchema = new Schema<IPaymentSharedSubjectLycee>({
    studentId: { type: Schema.Types.ObjectId, ref: "User" },
    sharedSubjectId: { type: Schema.Types.ObjectId, ref: "SharedSubjectLycee" },
    payementType: { type: String },
    rib: { type: String },
    files: [{ type: String }],
    status: { type: String, default: "pending", enum: ["pending", "paid"] },
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" }
  });
  
  const PaymentSharedSubjectLycee = model<IPaymentSharedSubjectLycee>(
    "PayementSharedSubjectLycee",
    paymentSharedSubjectSchema,
    "l-Payements-shared-subjects"
  );
  
  export default PaymentSharedSubjectLycee;