const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const ReleverDeNote = require("../models/ReleverDeNote");

exports.createReleverDeNote = async (req, res) => {
  try {
    const user = req.user;
    let scholarityConfigId;
    if (user) {
      if (!req.query.scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId is required' });
      }
      scholarityConfigId = req.query.scholarityConfigId;
    }
    const newReleverDeNote = new ReleverDeNote({
      scholarityConfigId,
      ...req.body
    });
    const savedReleverDeNote = await newReleverDeNote.save();
    const config = await UniversityScholarityConfig.findById(req.query.scholarityConfigId);
    config.releverDeNotes.push(savedReleverDeNote._id);
    await config.save();
    res.status(201).json({ message: "Relever de note a ajouter avec succes" })
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getAllReleverDeNotes = async (req, res) => {
  const { scholarityConfigId } = req.params;
  try {
    const releverDeNotes = await ReleverDeNote.find({ scholarityConfigId }).populate("parcour periode sousPeriode");
    res.status(200).json(releverDeNotes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getOneReleverDeNote = async (req, res) => {
  const { id } = req.params;
  try {
    const releverDeNote = await ReleverDeNote.findById(id).populate("periode sousPeriode").populate({
      path: "parcour",
      populate: [{ path: "niveau" }]
    });;
    if (!releverDeNote) return res.status(404).json({ message: "Relever de note not found" });
    res.status(200).json(releverDeNote);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getReleverDeNoteByParcour = async (req, res) => {
  const { parcourId } = req.params;
  try {
    const releverDeNote = await ReleverDeNote.findOne({ parcour: parcourId }).populate({
      path: "parcour",
      populate: [{ path: "modules", populate: [{ path: "subjects", populate: [{ path: "formule", populate: [{ path: "formules", populate: [{ path: "examType", }] }] }] }] }]
    });
    if (!releverDeNote) return res.status(404).json({ message: "Relever De note not found" });
    res.status(200).json(releverDeNote);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getReleverDeNoteByUser = async (req, res) => {
  const { parcour } = req.user;
  try {
    const releverDeNote = await ReleverDeNote.findOne({ parcour }).populate({
      path: "parcour",
      populate: [{ path: "modules", populate: [{ path: "subjects", populate: [{ path: "formule", populate: [{ path: "formules", populate: [{ path: "examType", }] }] }] }] }]
    }).populate("sousPeriode").populate({ path: "moyenes", populate: [{ path: "notes", populate: [{ path: "examType" }] }] });
    if (!releverDeNote) return res.status(404).json({ message: "Relever De note not found" });
    const notes = releverDeNote.moyenes.filter((moy) => moy.studentId.toString() === req.user._id.toString())
    res.status(200).json({ releverDeNote, notes });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.calculeMoyenneGenerale = async (req, res) => {
  const { parcour } = req.user;
  try {
    const releverDeNote = await ReleverDeNote.findOne({ parcour })
      .populate({
        path: "parcour",
        populate: [
          {
            path: "modules",
            populate: [
              {
                path: "subjects",
                populate: [
                  {
                    path: "formule",
                    populate: [{ path: "formules", populate: [{ path: "examType" }] }]
                  }
                ]
              }
            ]
          }
        ]
      })
      .populate("sousPeriode")
      .populate({
        path: "moyenes",
        populate: [{ path: "notes", populate: [{ path: "examType" }] }]
      });

    if (!releverDeNote) return res.status(404).json({ message: "Relever De note not found" });

    const studentId = req.user._id.toString();
    const notes = releverDeNote.moyenes.filter(moy => moy.studentId.toString() === studentId);

    // Calculate the general average
    let totalSum = 0;
    let totalCoefficient = 0;

    for (const module of releverDeNote.parcour.modules) {
      for (const subject of module.subjects) {
        const subjectCoefficient = subject.coefficient;
        const subjectMoyenne = notes.find(note => note.subjectId.toString() === subject._id.toString());

        if (subjectMoyenne) {
          totalSum += subjectMoyenne.moyeneGenerale * subjectCoefficient;
          totalCoefficient += subjectCoefficient;;
        }
      }
    }
    // Divide the total weighted average by the number of subjects
    const generalMoyenne = totalCoefficient > 0 ? totalSum / totalCoefficient : 0;
    let userMoyenneFound = false;

    // Update or create the moyenneGenerale entry for the user
    releverDeNote.moyeneGenerale.forEach((moy) => {
      if (moy.userId.toString() === req.user._id.toString()) {
        moy.moyenne = generalMoyenne;
        userMoyenneFound = true;
      }
    });

    if (!userMoyenneFound) {
      // If the user's moyenneGenerale doesn't exist, create it
      releverDeNote.moyeneGenerale.push({
        userId: req.user._id,
        moyenne: generalMoyenne
      });
    }

    // Save the updated ReleverDeNote document
    await releverDeNote.save();

    res.status(200).json({ releverDeNote, notes });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.updateReleverDeNote = async (req, res) => {
  const { id } = req.params;
  try {
    const releverDeNote = await ReleverDeNote.findByIdAndUpdate(id, { $set: req.body }, { new: true });
    if (!releverDeNote) return res.status(404).json({ message: "Relever de note not found" });
    res.status(200).json({ message: "Relever de note updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.deleteReleverDeNote = async (req, res) => {
  const { id } = req.params;
  try {
    const releverDenote = await ReleverDeNote.findById(id);
    if (!releverDenote) return res.status(404).json({ message: "Relever de note not found" });
    await releverDenote.deleteOne();
    const config = await UniversityScholarityConfig.findById(releverDenote.scholarityConfigId);
    config.releverDeNotes.pull(releverDenote._id);
    await config.save();
    res.status(200).json({ message: "Relever de note deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
