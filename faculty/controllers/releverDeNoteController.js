const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const _Module = require("../models/_Module");
const Moyenne = require("../models/Moyene");
const ParametreDadmission = require("../models/ParametreDadmission");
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
          },
          {
            path: "niveau",
            populate: [
              { path: "filiere" }
            ]
          }
        ]

      })
      .populate("sousPeriode")
      .populate("periode")
      .populate({
        path: "moyenes",
        populate: [{ path: "notes", populate: [{ path: "examType" }] }]
      });

    if (!releverDeNote) return res.status(404).json({ message: "Relever De note not found" });

    const studentId = req.user._id.toString();
    const notes = releverDeNote.moyenes.filter(moy => moy.studentId.toString() === studentId);
    // Calculate the general average and credits for each module
    let totalSum = 0;
    let totalCoefficient = 0;
    const moduleCredits = [];
    const subjectsCredits = [];

    for (const module of releverDeNote.parcour.modules) {
      let moduleTotalCoefficient = 0;
      let moduleSum = 0;

      for (const subject of module.subjects) {
        const subjectCoefficient = subject.coefficient;
        const subjectMoyenne = notes.find(note => note.subjectId.toString() === subject._id.toString());
        for (const moy of releverDeNote.moyenes) {
          if (moy.subjectId.toString() === subject._id.toString()) {

            const moyenne = await Moyenne.findById(moy._id);

            if (!moyenne) break;
            if (subjectMoyenne.moyeneGenerale >= 10) {
              moyenne.creditAcquis = subject.credit;
              await moyenne.save();
            } else {
              moyenne.creditAcquis = 0;
              await moyenne.save();
            }
          }
        }

        if (subjectMoyenne) {
          moduleSum += subjectMoyenne.moyeneGenerale * subjectCoefficient;
          moduleTotalCoefficient += subjectCoefficient;
        }
        subjectsCredits.push({
          subjectId: subject._id,
          subjectCredit: subject.credit,
        })
      }

      const final = moduleTotalCoefficient > 0 ? moduleSum / moduleTotalCoefficient : 0;
      // const moduleCredit = moduleTotalCoefficient;
      moduleCredits.push({
        moduleId: module._id,
        moduleName: module.name, // Assuming module has a name field
        credit: module.credit,
        moduleAverage: moduleTotalCoefficient > 0 ? moduleSum / moduleTotalCoefficient : 0,
      });

      totalSum += moduleSum;
      totalCoefficient += moduleTotalCoefficient;
    }
    let credW = 0;
    let credZ = 0;

    for (const modCredit of moduleCredits) {
      const _module = await _Module.findById(modCredit.moduleId).populate("subjects");
      if (!_module) continue; // Use continue to skip to the next module if not found

      for (const subject of _module.subjects) {
        const moyenne = await Moyenne.findOne({ subjectId: subject._id });
        if (!moyenne) continue; // Skip to the next subject if moyenne not found

        const releverDeNote = await ReleverDeNote.findById(moyenne.releverDeNote);
        if (!releverDeNote) continue; // Skip to the next subject if releverDeNote not found

        const moyenesTOUpdate = releverDeNote.moyeneModuleGeneral.filter(
          (moy) => moy.moduleId.toString() === _module._id.toString()
        );

        for (const mo of moyenesTOUpdate) {
          if (mo.moduleId.toString() === _module._id.toString()) {
            credW += subject.credit; // Accumulate subject credits
            credZ += moyenne.creditAcquis; // Accumulate acquired credits

            if (modCredit.moduleAverage >= _module.credit) {
              mo.creditAcquis = credW; // Assign accumulated credits
            } else {
              mo.creditAcquis = credZ; // Assign acquired credits
            }
          }
        }

        await releverDeNote.save(); // Save updates after processing all subjects for the current module
      }

      // Reset credW and credZ for the next module
      credW = 0;
      credZ = 0;
    }

    const allParametreDadmission = await ParametreDadmission.find({ scholarityConfigId:releverDeNote.scholarityConfigId });

    // Calculate the general average
    const generalMoyenne = totalCoefficient > 0 ? totalSum / totalCoefficient : 0;
    let mention = "";
    let admission = "";

    for (const parametreDadmission of allParametreDadmission) {
      if (parametreDadmission.type === "mention" && generalMoyenne <= parametreDadmission.max && generalMoyenne >= parametreDadmission.min) {
        mention = parametreDadmission.name;
      } else if (parametreDadmission.type === "admission" && generalMoyenne <= parametreDadmission.max && generalMoyenne >= parametreDadmission.min) {
        admission = parametreDadmission.name;
      }
    }

    let userMoyenneFound = false;
    for (const modCred of moduleCredits) {
      let moduleFound = false;
      for (const moy of releverDeNote.moyeneModuleGeneral) {
        if (moy.moduleId.toString() === modCred.moduleId.toString()) {
          moy.userId = req.user._id;
          moy.moyenneModule = modCred.moduleAverage;
          moduleFound = true;
          break; // Exit the loop once a match is found and updated
        }
      }

      if (!moduleFound) {
        releverDeNote.moyeneModuleGeneral.push({
          moduleId: modCred.moduleId,
          userId: req.user._id,
          moyenneModule: modCred.moduleAverage
        });
      }
    }


    // Update or create the moyenneGenerale entry for the user
    releverDeNote.moyeneGenerale.forEach((moy) => {
      if (moy.userId.toString() === req.user._id.toString()) {
        moy.moyenne = generalMoyenne;
        moy.mention = mention;
        moy.admission = admission;
        moy.credit = generalMoyenne >= 10
        userMoyenneFound = true;
      }
    });

    if (!userMoyenneFound) {
      // If the user's moyenneGenerale doesn't exist, create it
      releverDeNote.moyeneGenerale.push({
        userId: req.user._id,
        moyenne: generalMoyenne,
        admission: admission,
        mention: mention
      });
    }
    let crAq = 0;
    for (const creditAq of releverDeNote.moyeneModuleGeneral) {
      crAq += creditAq.creditAcquis;
    }
    releverDeNote.creditAcquisGeneral = crAq;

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
