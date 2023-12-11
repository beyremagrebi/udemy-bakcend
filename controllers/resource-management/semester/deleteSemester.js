const Facility = require("../../../models/Facility");
const Level = require("../../../models/Level");
const Semester = require("../../../models/Semester");


async function deleteSemesterReferences(semesterId) {
  try {
    await Level.updateMany({ semestres: semesterId }, { $pull: { semestres: semesterId } });
    await Facility.updateMany({ semesters: semesterId }, { $pull: { semesters: semesterId } });
  } catch (error) {
    console.error("Error removing semester references:", error);
    throw error;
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
