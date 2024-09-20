const User = require("../../global/models/User");
const Moyenne = require("../models/Moyene");
const ReleverDeNote = require("../models/ReleverDeNote");
const Subject = require("../models/Subject");

exports.createAndCalculMoyenne = async (req, res) => {
  try {
    const moyennes = req.body;
    const results = [];
    const moyenesToCreate = [];
    for (const moyenne of moyennes) {
      const subject = await Subject.findById(moyenne.subjectId).populate("formule");
      if (!subject) {
        return res.status(400).json({ message: "Subject not found" });
      }
      const student = await User.findById(moyenne.studentId);
      if (!student) return res.status(404).json({ message: "User not found" });
      const oldMoyenne = await Moyenne.findOne({ studentId: student._id, subjectId:subject._id });
      if (oldMoyenne) {
          const oldReleverDeNote = await ReleverDeNote.findById(oldMoyenne.releverDeNote);
          if(oldReleverDeNote) {
            oldReleverDeNote.moyenes.pull(oldMoyenne._id);
            await oldReleverDeNote.save();
          }
          await oldMoyenne.deleteOne();
      }
      let total = 0;
      let totalWeight = 0;
      const releverDeNote = await ReleverDeNote.findById(moyenne.releverDeNote);
      if(!releverDeNote) return res.status(404).json({message:"Relever de note not found"});
      for (const moyeneNote of moyenne.notes) {
        for (const formule of subject.formule.formules) {
          if (formule.examType.toString() === moyeneNote.examType.toString()) {
            const weightedNote = (moyeneNote.note * formule.pourcentage) / 100;
            total += weightedNote;
            totalWeight += formule.pourcentage;
          }
        }
      }

      // Calculate moyenne (average)
      const moyenneResult = totalWeight > 0 ? total / totalWeight * 100 : 0;
      results.push({ subjectId: moyenne.subjectId, moyenne: moyenneResult, studentId: moyenne.studentId });
      const moyenneToInsert = new Moyenne({
        subjectId: subject._id,
        studentId: student._id,
        notes: moyenne.notes,
        moyeneGenerale: moyenneResult,
        releverDeNote:releverDeNote._id
      });
      moyenesToCreate.push(moyenneToInsert);
      releverDeNote.moyenes.push(moyenneToInsert._id);
      await releverDeNote.save();
    }
    const moyenneToSave = await Moyenne.insertMany(moyenesToCreate);
    res.status(200).json({
      results,
      moyenneToSave
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.getAllMoyennesByStudent = async (req, res) => {
  const { studentId } = req.params;
  try {
    const moyenes = await Moyenne.find({ studentId });
    res.status(200).json(moyenes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getMoyenneById = async (req, res) => {
  const { id } = req.params;
  try {
    const moyenne = await Moyenne.findById(id);
    if (!moyenne) return res.status(404).json({ message: "Moyenne not found" });
    res.status(200).json(moyenne);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
exports.getAllMoyenesBySubject = async (req, res) => {
  const { subjectId } = req.params;
  try {
    const moyenes = await Moyenne.find({ subjectId });
    res.status(200).json(moyenes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
