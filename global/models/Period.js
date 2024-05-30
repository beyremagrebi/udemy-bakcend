const { Schema, model, Types } = require("mongoose");

const periodSchema = new Schema({
  name: { type: String },
  code: { type: String, unique: true },
  startDate: { type: Date },
  endDate: { type: Date },
  classes: [{ type: Types.ObjectId, ref: "Classe" }],
  semestres: [{ type: Types.ObjectId, ref: "Semester" }],
  modules: [{ type: Types.ObjectId, ref: "module" }],
  subjects: [{ type: Types.ObjectId, ref: "Subject" }],
  level: { type: Types.ObjectId, ref: "Level" },
  facility: { type: Types.ObjectId, ref: "Facility" }
});

periodSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await model("Semester").deleteMany({ _id: { $in: this.semestres } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

periodSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const semesterModel = model("Semester");

    const periods = await this.model.find(this.getQuery());

    const semestresIds = periods.reduce((ids, period) => {
      return ids.concat(period.semestres.map(id => id));
    }, []);

    await semesterModel.deleteMany({ _id: { $in: semestresIds.map(id => new Types.ObjectId(id)) } });

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

const Period = model("Period", periodSchema);
module.exports = Period;
