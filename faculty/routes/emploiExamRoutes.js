const EmploiExamController = require("../controllers/emploi-exam/emploiExamController");
const TimeTableExam = require("../models/emploiExam/TimeTableExam");
const rm = new (require("../../utils/RouteManager"))()


rm.post("/add-emploi-exam/:timeTableExamId", async (req, res) => {
  const { timeTableExamId } = req.params;
  try {
    const timeTableExam = await TimeTableExam.findById(timeTableExamId);
    if (!timeTableExam) res.status(404).json({ message: "Time table not found" });
    const emploiExam = await EmploiExamController.createEmploiExam(req.body, timeTableExam);
    timeTableExam.sessions.push(emploiExam._id);
    await timeTableExam.save();
    res.status(201).json(emploiExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.get("/get-one-emploi-exam/:id", async (req, res) => {
  try {
    const emploiExam = await EmploiExamController.getEmploiExamById(req.params.id);
    res.status(200).json(emploiExam);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

rm.put("/update-emploi-exam/:id", async (req, res) => {
  try {
    const updatedEmploiExam = await EmploiExamController.updateEmploiExam(req.params.id, req.body);
    res.status(200).json(updatedEmploiExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.delete("/delete-emploi-exam/:id", async (req, res) => {
  try {
    const deletedEmploiExam = await EmploiExamController.deleteEmploiExam(req.params.id);
    res.status(200).json(deletedEmploiExam);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

rm.get("/get-all-emploi-exam", async (req, res) => {
  try {
    const emploiExams = await EmploiExamController.listEmploiExams(req.query);
    res.status(200).json(emploiExams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.get("/get-time-table-exam-by-level/:levelId", async (req, res) => {
  const { levelId } = req.params;
  try {
    const timeTableWithLevel = await EmploiExamController.getTimeTableWithLevel(levelId);
    res.status(200).json(timeTableWithLevel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
rm.get("/get-emploi-exam/:instructorId", async (req,res) => {
  const { instructorId } = req.params;
  try {
    const emploiExams = await EmploiExamController.getEmploiExamByInstructor(instructorId);
    res.status(200).json(emploiExams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
})

module.exports = rm;
