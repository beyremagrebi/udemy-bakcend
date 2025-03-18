const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const ExamType = require("../models/ExamType");
const Formule = require("../models/Formule");

exports.createFormule = async (req, res) => {
  try {
    const user = req.user;
    let scholarityConfigId;
    if (user) {
      if (!req.query.scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId is required' });
      }
      scholarityConfigId = req.query.scholarityConfigId;
      const newFormule = new Formule({
        ...req.body,
        scholarityConfigId
      });
      const savedFormule = await newFormule.save();
      if (savedFormule.formules.length > 0) {
        savedFormule.formules.map(async (formul) => {
          const examType = await ExamType.findById(formul.examType);
          if (!examType) return res.status(404).json({ message: "Exam type not found" });
          examType.configFormules.push(savedFormule._id);
          await examType.save();
        })
      }
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      config.formules.push(savedFormule._id);
      await config.save();
      return res.status(201).json({ message: "Formules ajoutees avec succes" })
    } else {
      return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
}

exports.getAllFormules = async (req, res) => {
  const { scholarityConfigId } = req.params;
  try {
    const formules = await Formule.find({ scholarityConfigId }).populate("subjects");
    res.status(200).json(formules);
  } catch (error) {
    console.log(error);
    res.status(500).json({ messsage: "Internal Server Error" });
  }
}



exports.getOneFormule = async (req, res) => {
  const { formuleId } = req.params;
  try {
    const formule = await Formule.findById(formuleId);
    if (!formule) return res.status(404).json({ message: "Formule not found" });
    res.status(200).json(formule)
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.updateFormule = async (req, res) => {
  const { id } = req.params;
  try {
    const formule = await Formule.findById(id);
    if (!formule) return res.status(404).json({ message: "Formule not found" });
    await formule.updateOne({ $set: req.body }, { new: true });
    res.status(200).json(formule);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.deleteFormule = async (req, res) => {
  const { id } = req.params;
  try {
    const formule = await Formule.findById(id);
    if (!formule) return res.status(404).json({ message: "formule not found" });
    await formule.deleteOne();
    const config = await UniversityScholarityConfig.findById(formule.scholarityConfigId);
    if (!config) return res.status(404).json({ message: "Scholarite config not found" });
    config.formules.pull(formule._id);
    await config.save();
    res.status(200).json({ message: "Formule is deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
