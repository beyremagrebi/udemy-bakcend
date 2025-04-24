
import { Schema, model, Types } from "mongoose";
import { IPaymentSharedSubjectCollege } from "../types/paymentSharedSubject.interface";





const paymentSharedSubjectSchema = new Schema<IPaymentSharedSubjectCollege>({
    studentId: { type: Schema.Types.ObjectId, ref: "User" },
    sharedSubjectId: { type: Schema.Types.ObjectId, ref: "SharedSubjectCollege" },
    payementType: { type: String },
    rib: { type: String },
    files: [{ type: String }],
    status: { type: String, default: "pending", enum: ["pending", "paid"] },
    scholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" }
  });
  
  const PayementSharedSubjectCollege = model<IPaymentSharedSubjectCollege>(
    "PayementSharedSubjectCollege",
    paymentSharedSubjectSchema,
    "C-Payements-shared-subjects"
  );
  
  export default PayementSharedSubjectCollege;