import { UserDocument } from '../square/models/user.model';
import { Express } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
      files?: { [fieldname: string]: Express.Multer.File[] } | Express.Multer.File[];
    }
  }
}