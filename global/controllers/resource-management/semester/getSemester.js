const Level = require("../../../models/Level");
const Period = require("../../../models/Period");
const Semester = require("../../../models/Semester");
const Speciality = require("../../../models/Speciality");

/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
exports.getAllSemesters = async (req, res) => {
  const { facilityId } = req.params;
  try {
    const semesters = await Semester.find({ facility: facilityId }).populate("level classes subjects modules period");
    for (const semester of semesters) {
      if (!semester.level || !semester.level.speciality) continue;
      const speciality = await Speciality.findById(semester.level.speciality).populate("departement");
      if (!speciality) break;
      semester.level.speciality = speciality;
    }
    res.status(200).json(semesters);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
exports.getAllSemestresByLevel = async (req, res) => {
  const { levelCode } = req.params;
  try {
    const semestres = await Level.findOne({ code: levelCode }).populate("semestres periods");
    res.status(200).json(semestres);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
/**
 * @author Med Aziz Guennichi
 * @param {object} req 
 * @param {object} res 
 */
exports.getOneSemester = async (req, res) => {
  const { code } = req.params;
  try {
    const semester = await Semester.findOne({ code });
    if (!semester) return res.status(404).json({ message: "Semester not found" });
    res.status(200).json(semester);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
exports.getAllSemestresByPeriod = async (req, res) => {
  const { periodCode } = req.params;
  try {
    const semestres = await Period.findOne({ code: periodCode }).populate("semestres");
    res.status(200).json(semestres);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
