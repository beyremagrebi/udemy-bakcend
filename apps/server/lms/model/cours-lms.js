const { default: mongoose } = require("mongoose");

const CoursSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description :{ type: String,},
    files:[],
    creator: { type: mongoose.Types.ObjectId, ref: "User" },
}, { timestamps: true  , strict: false },
);

const CoursLms = mongoose.model(
    "CoursLMS",
    CoursSchema,
    "cours-lms",

);
module.exports = CoursLms;