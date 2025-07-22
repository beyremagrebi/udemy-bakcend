const { default: mongoose } = require("mongoose");

const lessonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    files:[{type:String}],
    creator: { type: mongoose.Types.ObjectId, ref: "User" },
}, { timestamps: true  , strict: false },
);

const lessonLms = mongoose.model(
    "lessonLMS",
    lessonSchema,
    "lesson-lms",

);
module.exports = lessonLms;