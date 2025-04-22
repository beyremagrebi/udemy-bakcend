const mongoose = require("mongoose");





import { Schema, model, Types, models } from "mongoose";
import { IreviouLycee } from "../types/reviou.interface";


const reviouLyceeSchema = new Schema<IreviouLycee>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    rate:{type:Number},
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlanningLycee" },
  },
);

export const ReviouLycee =
  models.ReviouLycee || model<IreviouLycee>("ReviouLycee", reviouLyceeSchema, "L-Revious");
