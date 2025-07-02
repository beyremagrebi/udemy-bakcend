import mongoose, { Model } from 'mongoose';

import {ScholarityConfigModelType } from '../types/classe.service.types';
import { SharedSubjectModelTypee } from '../types/bibliotheque.types';
import { Request, Response } from 'express'; // Missing Express types

export class SharedSubjectService<T extends string> {
 
  
  private readonly sharedSubjectModel : Model<SharedSubjectModelTypee<T>> ;
  
  private readonly scholarityConfigModel : Model<ScholarityConfigModelType<T>> ;

  private readonly scholarityConfigType: T;

  constructor({
    
    ScholarityConfigType,
    SharedSubjectModel,
    ScholarityConfigModel
 
  }: {
    SharedSubjectModel:Model<SharedSubjectModelTypee<T>>
    ScholarityConfigModel:Model<ScholarityConfigModelType<T>>

    

    ScholarityConfigType: T;
  }) {
    this.scholarityConfigType = ScholarityConfigType;
    this.sharedSubjectModel = SharedSubjectModel ;
    this.scholarityConfigModel = ScholarityConfigModel ;


    }


    async createSharedSubject(req: Request, res: Response): Promise<Response> {
        const { name, instructor, sharedWithClasses, isPaid, price } = req.body;
        const scholarityConfigId = req.query.scholarityConfigId;
        if (!scholarityConfigId) {
            return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        const user = req.user;
        if (!user) {
            return res.status(403).json({ message: 'Vous n\'êtes pas autorisé' });
        }
        if (!name) {
            return res.status(400).json({ message: 'Name is required' });
        }
        const existingSharedSubject = await this.sharedSubjectModel.findOne({ name });
        if (existingSharedSubject) {
            return res.status(400).json({ message: `Le nom de la matière "${name}" existe déjà, merci de saisir un autre nom !` });
        }
    
        const newSharedSubject = new this.sharedSubjectModel({
            name,
            instructor,
            scholarityConfigId,
            sharedWithClasses: sharedWithClasses || [],
            isPaid: isPaid || false, // Default to free if not specified
            price: isPaid ? price || 1 : 1, // Set price only if the subject is paid
        });
    
        try {
            const savedSharedSubject = await newSharedSubject.save();
            if (!savedSharedSubject) {
                return res.status(500).json({ message: 'Failed to save the shared subject' });
            }
    
            const savedConfig = await this.scholarityConfigModel.findByIdAndUpdate(
                scholarityConfigId,
                { $push: { sharedSubjects: savedSharedSubject._id } },
                { new: true }
            );
    
            if (!savedConfig) {
                return res.status(500).json({ message: 'Failed to update the scholarity config' });
            }
    
            return res.status(200).json({ message: 'Shared subject created successfully', savedSharedSubject });
        } catch (error) {
            console.error("Error fetching sessions:", error);
            return res.status(500).json({ message: "Internal server error", error });
        }
    };
 async getOneSharedSubject(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;

    try {
        const sharedSubject = await this.sharedSubjectModel.findById(id)
            .populate('instructor sharedWithClasses')
            .lean()
            .exec();

        if (!sharedSubject) {
            return res.status(404).json({ message: 'Shared subject not found' });
        }

        // Check if the instructor is valid
        if (!sharedSubject.instructor) {
            return res.status(404).json({ message: 'Instructor not found' });
        }

        if (!Array.isArray(sharedSubject.sharedWithClasses)) {
            return res.status(500).json({ message: 'sharedWithClasses is not an array' });
        }
        
        return res.status(200).json(sharedSubject);
    }  catch (error) {
            console.error("Error fetching sessions:", error);
            return res.status(500).json({ message: "Internal server error", error });
        }
    };

async getAllSharedSubjects(req: Request, res: Response): Promise<Response> {
    const { scholarityConfigId } = req.params;

    try {
        if (!scholarityConfigId) {
            return res.status(400).json({ message: 'scholarityConfigId is required' });
        }

        const sharedSubjects = await this.sharedSubjectModel.find({ scholarityConfigId })
            .populate('instructor');

        // find() always returns an array (empty if no matches), so no need for null check
        return res.status(200).json(sharedSubjects);
    } catch (error) {
        console.error("Error fetching sessions:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
};

async updateSharedSubject(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;
    const { name, instructor, sharedWithClasses, isPaid, price } = req.body;

    try {
        const existingSharedSubject = await this.sharedSubjectModel.findOne({ name, _id: { $ne: id } });
        if (existingSharedSubject) {
            return res.status(400).json({ message: `The name "${name}" already exists` });
        }

        const sharedSubject = await this.sharedSubjectModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    name,
                    instructor,
                    sharedWithClasses: sharedWithClasses || [],
                    isPaid,
                    price: isPaid ? price || 0 : 0,
                },
            },
            { new: true, runValidators: true }
        ).exec();

        if (!sharedSubject) {
            return res.status(404).json({ message: 'Shared subject not found' });
        }

        return res.status(200).json(sharedSubject);
    } catch (error) {
        console.error("Error fetching sessions:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
};

async deleteSharedSubject(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;
    try {
        const sharedSubject = await this.sharedSubjectModel.findByIdAndDelete(id);
        if (!sharedSubject) {
            return res.status(404).json({ message: 'Shared subject not found' });
        }

        await this.scholarityConfigModel.updateOne(
            { _id: sharedSubject.scholarityConfigId },
            { $pull: { sharedSubjects: sharedSubject._id } }
        );

        return res.status(200).json({ message: 'Shared subject deleted successfully' });
    } catch (error) {
        console.error("Error fetching sessions:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
};

async getSharedSubjectsByIsPaid(req: Request, res: Response): Promise<Response> {
    const { isPaid, scholarityConfigId, limit, page } = req.query;

    if (typeof isPaid !== 'string' || !['true','false'].includes(isPaid)) {
        return res.status(400).json({ message: 'Valid isPaid parameter required' });
    }

    if (!scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId parameter required' });
    }
    const parsedLimit = parseInt(String(limit), 10);
    const parsedPage = parseInt(String(page), 10);
  
    try {
        const filter = {
            isPaid: isPaid === 'true',
            scholarityConfigId
          };
        const sharedSubjects = await this.sharedSubjectModel.find(filter)
        .populate('instructor') // you can change fields as needed
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit)
        .lean();
    const total = await this.sharedSubjectModel.countDocuments(filter)
        return res.status(200).json({
            data:sharedSubjects,
            totalPages: Math.ceil(total / parsedLimit),
            currentPage: parsedPage,
        });
    } catch (error) {
        console.error("Error fetching sessions:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
};
  
}

  
    
    
  



export default SharedSubjectService;
