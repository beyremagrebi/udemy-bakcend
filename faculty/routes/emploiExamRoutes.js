const express = require("express");
const EmploiExamController = require("../controllers/emploi-exam/emploiExamController");

const router = express.Router();

router.post("/add-session", async (req, res) => {
  try {
    const emploiExam = await EmploiExamController.createEmploiExam(req.body);
    res.status(201).json(emploiExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const emploiExam = await EmploiExamController.getEmploiExamById(req.params.id);
    res.status(200).json(emploiExam);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedEmploiExam = await EmploiExamController.updateEmploiExam(req.params.id, req.body);
    res.status(200).json(updatedEmploiExam);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedEmploiExam = await EmploiExamController.deleteEmploiExam(req.params.id);
    res.status(200).json(deletedEmploiExam);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const emploiExams = await EmploiExamController.listEmploiExams(req.query);
    res.status(200).json(emploiExams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
