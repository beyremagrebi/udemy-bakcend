const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true },
    coefficient: { type: Number, default: 1 },
    categorie: { type: String, enum: ["Matiere", "Optional"], required: true },
    icon: { type: Number }, // Material icon / EXP : 0xe55a
    color: { type: String }, // HTML Color code / EXP : AABBCC
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    types: [{ type: mongoose.Types.ObjectId, ref: "SubjectTypeLycee" }],
    formule: { type: mongoose.Types.ObjectId, ref: "FormuleLycee" },
    instructor: { type: mongoose.Types.ObjectId, ref: "User" },
    level: { type: mongoose.Types.ObjectIdn, ref: "LevelLycee" },
    parcour: { type: mongoose.Types.ObjectId, ref: "ParcourLycee" },
    sections: {
        type: mongoose.Schema.Types.Mixed, // Allows both array and single value
        validate: {
            validator: function (value) {
                if (this.categorie === "Optional") {
                    return Array.isArray(value) && value.every(v => mongoose.Types.ObjectId.isValid(v));
                } else {
                    return mongoose.Types.ObjectId.isValid(value);
                }
            },
            message: props =>
                Array.isArray(props.value)
                    ? "For categorie 'Matiere', sections should be a single ObjectId."
                    : "For categorie 'Optional', sections should be an array of ObjectIds."
        }
    }
});

// 🔹 Middleware to Convert Strings to ObjectId Before Saving
subjectSchema.pre("insertMany", function (next, docs) {
    docs.forEach(doc => {
        if (doc.categorie === "Optional") {
            if (!Array.isArray(doc.sections)) {
                doc.sections = doc.sections ? [doc.sections] : [];
            }
            doc.sections = doc.sections.map(s => new mongoose.Types.ObjectId(s));
        } else {
            if (Array.isArray(doc.sections)) {
                doc.sections = doc.sections.length > 0 ? doc.sections[0] : null;
            }
            if (doc.sections) {
                doc.sections = new mongoose.Types.ObjectId(doc.sections);
            }
        }
    });

    next();
});
subjectSchema.pre("save", function (next) {
    if (this.categorie === "Optional") {
        if (!Array.isArray(this.sections)) {
            this.sections = this.sections ? [this.sections] : [];
        }
        this.sections = this.sections.map(s => new mongoose.Types.ObjectId(s));
    } else {
        if (Array.isArray(this.sections)) {
            this.sections = this.sections.length > 0 ? this.sections[0] : null;
        }
        if (this.sections) {
            this.sections = new mongoose.Types.ObjectId(this.sections);
        }
    }
    next();
});


const Subject = mongoose.model("SubjectLycee", subjectSchema, "subjectLycees", { strict: false });
module.exports = Subject;
