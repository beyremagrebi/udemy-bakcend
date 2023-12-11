const Classe = require("../../../models/Classe");
const Facility = require("../../../models/Facility");
const Level = require("../../../models/Level");
const Semester = require("../../../models/Semester");
const Subject = require("../../../models/Subject");
const _Module = require("../../../models/_Module");


async function deleteSemesterReferences(semesterId) {
  try {
    await Level.updateMany({ semestres: semesterId }, { $pull: { semestres: semesterId } });
    await Facility.updateMany({ semesters: semesterId }, { $pull: { semesters: semesterId } });
  } catch (error) {
    console.error("Error removing semester references:", error);
    throw error;
  }
}

exports.deleteSemesterReference = async (req, res) => {
  const { code } = req.params;
  try {
    const semester = await Semester.findOne({ code });
    if (!semester) return res.status(404).json({ message: "Semester not found" });

    semester.classes = [];
    semester.modules = [];
    semester.subjects = [];
    await semester.save();

    await Classe.updateMany({ semester: semester._id }, { $unset: { semester: true } });
    await _Module.updateMany({ semester: semester._id }, { $unset: { semester: true } });
    await Subject.updateMany({ semester: semester._id }, { $unset: { semester: true } });

    res.status(200).json({ message: "Semester references removed successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
exports.checkSemesterReference = async (req, res) => {
  const { code } = req.params;
  try {
    const semester = await Semester.findOne({ code });
    if (!semester) return res.status(404).json({ message: "Semester not found" });
    const subjects = await Subject.find({ semester: semester._id });
    if (subjects.length > 0) {
      return res.status(201).json({ message: "Semester has subjects" });
    }
    const modules = await _Module.find({ semester: semester._id });
    if (modules.length > 0) {
      return res.status(201).json({ message: "Semester has modules" });
    }
    const classes = await Classe.find({ semester: semester._id });
    if (classes.length > 0) {
      return res.status(201).json({ message: "Semester has classes" });
    }
    res.status(200).json({ message: "Semester is ready to delete" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.deleteSemester = async (req, res) => {
  const { code } = req.params;
  try {
    const semester = await Semester.findOne({ code });
    if (!semester) {
      return res.status(404).json({ message: "Semester not found" });
    }
    await deleteSemesterReferences(semester._id);
    await semester.deleteOne();
    res.status(200).json({ message: "Semester deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
