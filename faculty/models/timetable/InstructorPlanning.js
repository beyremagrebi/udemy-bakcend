const {Schema, model} = require("mongoose");
const DayEnum = require("./DayEnum");

const schema = new Schema({
    workingDays: [{type: String, enum: DayEnum, default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]}],
})

const InstructorPlanning = model("InstructorPlanning", schema);

module.exports = InstructorPlanning;
