import mongoose, { Model, Types } from 'mongoose';

import { ClasseModelType, ScholarityConfigModelType } from '../types/classe.service.types';
import { PaymentSharedSubjectModelTypee, SharedSubjectModelTypee } from '../types/bibliotheque.types';
import { Request, Response } from 'express'; // Missing Express types
import { PaginationRequest } from '../../types/pagination';

export class PaymentSharedSubjectService<T extends string> {
 
  
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly sharedSubjectModel : Model<SharedSubjectModelTypee<T>> ;
  
  private readonly scholarityConfigModel : Model<ScholarityConfigModelType<T>> ;
  private readonly paymentSharedSubjectModel : Model<PaymentSharedSubjectModelTypee<T>>;
  private readonly scholarityConfigType: T;

  constructor({
    
    ScholarityConfigType,
    ClasseModel,
    SharedSubjectModel,
    ScholarityConfigModel,
    PaymentSharedSubjectModel
 
  }: {
    ClasseModel: Model<ClasseModelType<T>>;
    SharedSubjectModel:Model<SharedSubjectModelTypee<T>>
    ScholarityConfigModel:Model<ScholarityConfigModelType<T>>
    PaymentSharedSubjectModel:Model<PaymentSharedSubjectModelTypee<T>>
    

    ScholarityConfigType: T;
  }) {
    this.scholarityConfigType = ScholarityConfigType;
    this.classeModel = ClasseModel ;
    this.sharedSubjectModel = SharedSubjectModel ;
    this.scholarityConfigModel = ScholarityConfigModel ;
    this.paymentSharedSubjectModel = PaymentSharedSubjectModel ;


    }
    async createPayement(req: Request, res: Response): Promise<Response> {
      const { sharedSubjectId } = req.params;
      try {
          const user = req.user;
          if (!user) {
              return res.status(403).json({ message: "Authentication required" });
          }
  
          const sharedSubject = await this.sharedSubjectModel.findById(sharedSubjectId);
          if (!sharedSubject) {
              return res.status(404).json({ message: "Shared Subject not found" });
          }
  
          const existingPayment = await this.paymentSharedSubjectModel.findOne({ 
              studentId: user._id, 
              sharedSubjectId 
          });
          if (existingPayment) {
              return res.status(400).json({ message: "Payment already exists for this subject" });
          }
  
          const newPayment = await this.paymentSharedSubjectModel.create({
              studentId: user._id,
              sharedSubjectId,
              payementType: req.body.payementType,
              rib: req.body.rib,
              files: req.body.files,
              scholarityConfigId: sharedSubject.scholarityConfigId,
              status: "pending"  // Added default status
          });
  
          return res.status(201).json(newPayment);
      } catch (error) {
          console.error("Create payment error:", error);
          const message = error instanceof Error ? error.message : "Internal Server Error";
          return res.status(500).json({ message });
      }
  }
  async getPaymentsStudents(req: PaginationRequest, res: Response): Promise<Response> {
    const page = req.pagination?.page ?? 1;
    const limit = req.pagination?.limit ?? 10;
    const user = req.user;
    const { payementType, status, search, price } = req.query;
  
    try {
      if (!user) {
        return res.status(403).json({ message: "Authentication required" });
      }
      if (user.role !== "student") {
        return res.status(403).json({ message: "Access forbidden" });
      }
  
      // Build query for payments
      const query: any = { studentId: user._id };
  
      if (payementType) query.payementType = payementType;
      if (status) query.status = status;
  
      // Build sharedSubject filter
      const sharedSubjectFilter: any = {};
      if (search) sharedSubjectFilter.name = { $regex: search, $options: "i" };
      if (price) sharedSubjectFilter.price = Number(price);
  
      if (Object.keys(sharedSubjectFilter).length > 0) {
        // Find matching sharedSubject IDs
        const sharedSubjects = await this.sharedSubjectModel.find(sharedSubjectFilter).select("_id");
        const sharedSubjectIds = sharedSubjects.map((s) => s._id);
  
        if (sharedSubjectIds.length === 0) {
          // No matches => no payments
          return res.status(200).json({
            data: [],
            totalPages: 0,
            currentPage: page,
          });
        }
  
        query.sharedSubjectId = { $in: sharedSubjectIds };
      }
  
      const total = await this.paymentSharedSubjectModel.countDocuments(query);
  
      const payments = await this.paymentSharedSubjectModel.find(query)
        .populate("sharedSubjectId")
        .skip((page - 1) * limit)
        .limit(limit);
  
      return res.status(200).json({
        data: payments,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error("Payment student fetch error:", error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return res.status(500).json({ message });
    }
  }
  
  async getPayementsInstructor(req: PaginationRequest, res: Response): Promise<Response> {
    const page = req.pagination?.page ?? 1;
    const limit = req.pagination?.limit ?? 10;
    const user = req.user;
    const { payementType, status, search, price } = req.query;
  
    try {
      if (!user) {
        return res.status(403).json({ message: "Authentication required" });
      }
  
      if (user.role !== "instructor") {
        return res.status(403).json({ message: "Access forbidden" });
      }
  
      // Build filter for SharedSubject
      const sharedSubjectFilter: any = { instructor: user._id };
  
      if (search) sharedSubjectFilter.name = { $regex: search, $options: "i" };
      if (price) sharedSubjectFilter.price = Number(price);
  
      // Find all sharedSubject IDs that belong to instructor + optional filters
      const sharedSubjects = await this.sharedSubjectModel.find(sharedSubjectFilter).select("_id");
      const sharedSubjectIds = sharedSubjects.map((s) => s._id);
  
      if (sharedSubjectIds.length === 0) {
        return res.status(200).json({
          data: [],
          totalPages: 0,
          currentPage: page,
        });
      }
  
      // Now filter payments that match these sharedSubject IDs
      const paymentFilter: any = { sharedSubjectId: { $in: sharedSubjectIds } };
  
      if (payementType) paymentFilter.payementType = payementType;
      if (status) paymentFilter.status = status;
  
      const total = await this.paymentSharedSubjectModel.countDocuments(paymentFilter);
  
      const payments = await this.paymentSharedSubjectModel.find(paymentFilter)
        .populate("sharedSubjectId studentId")
        .skip((page - 1) * limit)
        .limit(limit);
  
      return res.status(200).json({
        data: payments,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error("Instructor payments error:", error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return res.status(500).json({ message });
    }
  }
  
  
async getPayementsUtilisateur(req: PaginationRequest, res: Response): Promise<Response> {
    const page = req.pagination?.page ?? 1;
    const limit = req.pagination?.limit ?? 10;
    const { scholarityConfigId } = req.params;
    const { payementType, status, search, price } = req.query;
  
    try {
      const query: any = { scholarityConfigId };
      let sharedSubjectFilter: any = {};
  
      if (search) {
        sharedSubjectFilter.$or = [
          { name: { $regex: search, $options: "i" } },
          { code: { $regex: search, $options: "i" } }
        ];
      }
  
      if (price) {
        sharedSubjectFilter.price = Number(price); // match exact price
      }
  
      if (Object.keys(sharedSubjectFilter).length > 0) {
        // Trouver les matières partagées filtrées
        const sharedSubjects = await this.sharedSubjectModel.find(sharedSubjectFilter).select('_id');
        const sharedSubjectIds = sharedSubjects.map((s) => s._id);
        query.sharedSubjectId = { $in: sharedSubjectIds };
      }
  
      if (payementType) {
        query.payementType = payementType;
      }
  
      if (status) {
        query.status = status;
      }
  
      const payments = await this.paymentSharedSubjectModel.find(query)
        .populate("sharedSubjectId studentId")
        .skip((page - 1) * limit)
        .limit(limit);
  
      const total = await this.paymentSharedSubjectModel.countDocuments(query);
  
      return res.status(200).json({
        data: payments,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      });
  
    } catch (error) {
      console.error("Utilisateur payments error:", error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return res.status(500).json({ message });
    }
  }
  

async getDataForInstructor(req: PaginationRequest, res: Response): Promise<Response> {
    const page = req.pagination?.page ?? 1; 
    const limit = req.pagination?.limit ?? 10; 
    const user = req.user;

    try {
        if (!user) {
            return res.status(403).json({ message: "Authentication required" });
        }

        const allSharedSubjects = await this.sharedSubjectModel.find({ instructor: user._id });

        // Collect sharedSubject data with their payements
        const sharedSubjectsWithPayements = [];
        for (const sharedSubject of allSharedSubjects) {
            const payements = await this.paymentSharedSubjectModel.find({ sharedSubjectId: sharedSubject._id });
            sharedSubjectsWithPayements.push({ ...sharedSubject.toObject(), payements });
        }

        const startIndex = (page - 1) * limit;
        const paginatedSharedSubjects = sharedSubjectsWithPayements.slice(startIndex, startIndex + limit);

        return res.status(200).json({
            data: paginatedSharedSubjects,
            totalPages: Math.ceil(sharedSubjectsWithPayements.length / limit),
            currentPage: page,
        });
    } catch (error) {
        console.error(error);
        const message = error instanceof Error ? error.message : "Internal Server Error";
        return res.status(500).json({ message });
    }
};
  
async markPayementAsPaid(req: Request, res: Response): Promise<Response> {
  const { payementId } = req.params;
  try {
      const payement = await this.paymentSharedSubjectModel.findById(payementId)
          .populate('sharedSubjectId')
          .orFail(new Error('Payment not found')) as unknown as PaymentSharedSubjectModelTypee<T> & {
              sharedSubjectId: Types.ObjectId;
              studentId: Types.ObjectId;
              status: 'pending' | 'paid';
          };

      if (payement.status === "paid") {
          return res.status(400).json({ message: "Payment already marked as paid" });
      }

      payement.status = "paid";
      await payement.save();

      const sharedSubject = await this.sharedSubjectModel.findById(payement.sharedSubjectId);
      if (sharedSubject) {
          if (!sharedSubject.studentsPais.includes(payement.studentId)) {
              sharedSubject.studentsPais.push(payement.studentId);
              await sharedSubject.save();
          }
      }

      return res.status(200).json(payement);
  } catch (error) {
      console.error("Payment update error:", error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return res.status(500).json({ message });
  }
};
async deletePayment(req: Request, res: Response): Promise<Response> {
  const { id } = req.params;
  try {
      const payement = await this.paymentSharedSubjectModel.findByIdAndDelete(id);
      if (!payement) {
          return res.status(404).json({ message: "Payment not found" });
      }
      return res.status(200).json({ message: "Payment deleted successfully" });
  } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return res.status(500).json({ message });
  }
}
}

  
    
    
  



export default PaymentSharedSubjectService;
