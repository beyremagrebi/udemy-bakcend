const { model, Schema, Types } = require("mongoose");

// Define a Mongoose schema for representing plans
const planSchema = new Schema({
  // Reference to the associated class for the plan
  class: { type: Types.ObjectId, ref: "ClasseFaculty" },

  prof: { type: Types.ObjectId, ref: "User" },
  // Start date of the plan
  startDate: { type: Date, required: true },

  // End date of the plan
  endDate: { type: Date, required: true },

  // Start time of the plan
  startTime: { type: String, required: true },
  // End time of the plan
  endTime: { type: String, required: true },

  // Days of the week when the plan is scheduled
  days: [{ type: String, enum: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"] }],

  // Array of session references associated with the plan
  sessions: [{ type: Types.ObjectId, ref: "Session" }],

  planingSettings: {type: Types.ObjectId, ref: 'PlaningSettings'},

  // Reference to the associated facility for the plan
  facility: { type: Types.ObjectId, ref: "Facility" }
});

planSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await model("Session").deleteMany({ _id: { $in: this.sessions } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});
planSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const sessionModel = model("Session");
    const plans = await this.model.find(this.getQuery());
    const sessionsIds = plans.reduce((ids, plan) => {
      return ids.concat(plan.sessions.map(id => id));
    }, []);
    await sessionModel.deleteMany({ _id: { $in: sessionsIds.map(id => new Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

// Create a Mongoose model for the Planing schema
const Planing = model("Planing", planSchema);

module.exports = Planing;
