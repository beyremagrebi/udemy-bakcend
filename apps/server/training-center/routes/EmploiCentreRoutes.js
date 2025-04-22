const EmploiCentreController = require("../controllers/Emploi/emploiCentreController");
const TimeTableCentreModel = require("../models/Emploi/TimetableEmploi"); 
const RouteManager = require("../../utils/RouteManager");
const rm = new RouteManager();

rm.post("/add-emploi-centre/:TimeTableCentreId", async (req, res) => {
  const { TimeTableCentreId } = req.params;
  const { dates, class: classId, ...otherData } = req.body; 

  try {
      const timeTableCentre = await TimeTableCentreModel.findById(TimeTableCentreId);
      if (!timeTableCentre) {
          return res.status(404).json({ message: "Time table not found" });
      }

      const emploiCentres = [];

      for (let date of dates) {
          const emploiCentreData = { ...otherData, date, class: classId }; // Include class in the data
          const emploiCentre = await EmploiCentreController.createEmploiCentre(emploiCentreData);
          timeTableCentre.sessions.push(emploiCentre._id);
          emploiCentres.push(emploiCentre);
      }

      await timeTableCentre.save();
      res.status(201).json(emploiCentres);
  } catch (error) {
      console.error("Error adding emploi centre:", error);
      res.status(400).json({ error: error.message });
  }
});

rm.put("/emploi-centre/:id", async (req, res) => {
  try {
    const updatedEmploiCentre = await EmploiCentreController.updateEmploiCentre(req.params.id, req.body);
    res.status(200).json(updatedEmploiCentre);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.delete("/emploi-centre/:id", async (req, res) => {
  try {
    const deletedEmploiCentre = await EmploiCentreController.deleteEmploiCentre(req.params.id);
    res.status(200).json(deletedEmploiCentre);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

rm.get("/emploi-centres", async (req, res) => {
  try {
    const emploiCentres = await EmploiCentreController.listEmploiCentres(req.query);
    res.status(200).json(emploiCentres);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.get("/emploi-centre/instructor/:instructorId", async (req, res) => {
  const { instructorId } = req.params;
  try {
    const emploiCentres = await EmploiCentreController.getEmploiCentreByInstructor(instructorId);
    res.status(200).json(emploiCentres);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

rm.get("/timetable-centre/classe/:classeId", async (req, res) => {
    const { classeId } = req.params;
    try {
      const timeTable = await EmploiCentreController.getTimeTableWithClasse(classeId);
      res.status(200).json(timeTable);
    } catch (error) {
        console.log(error)
      res.status(500).json({ error: error.message });
    }
  });
  rm.get("/emploi-student/:studentId", async (req, res) => {
    const { studentId } = req.params;
    try {
                 
        const emploi = await EmploiCentreController.getEmploiByStudent(studentId);
        res.status(200).json(emploi);
    } catch (error) {
        console.error("Error fetching emploi for student:", error);
        res.status(500).json({ error: error.message });
    }
});
  

module.exports = rm;
