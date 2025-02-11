const Timetable = require("../../models/timetable/Timetable")
const Session = require("../../models/timetable/Session")
const Classe = require("../../models/Classe")
const Salle = require("../../models/Salle")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const AttendanceInstructor = require("../../models/timetable/AttendanceInstructor")

const { ErrorResponse } = require("../../../utils/response")
const TimetableGenerator = require("../../helpers/TimetableGenerator")
const SubjectType = require("../../models/SubjectType")
const MainPlannig = require("../../models/timetable/MainPlanning")
const Reviou = require("../../models/timetable/Revious")

exports.getAll = function (req, res) {
  const { ScholarityConfigId } = req.query
  console.log("enter to the function")
  Timetable.find({ ScholarityConfigId })
    .populate("class")
    .populate({
      path: "config",
    })
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.status(500).send(err)
    })
}

exports.getByClass = function (req, res) {
  Timetable.find({ class: req.query.class, validUntil: { $gte: new Date() } })
    .populate("class config")
    .populate("class")
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}

exports.create = function async(req, res) {
  const timetable = new Timetable(req.body)
  timetable
    .save()
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}

exports.update = function (req, res) {
  Timetable.findByIdAndUpdate(req.params.id, req.body)
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}

exports.delete = function (req, res) {
  Timetable.findByIdAndDelete(req.params.id)
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}

exports.deleteAll = function (req, res) {
  Timetable.deleteMany({})
    .then(function (timetable) {
      res.json(timetable)
    })
    .catch(function (err) {
      res.send(err)
    })
}


exports.affectSessionsAutomatically = async function (req, res) {
  try {
    const { sousperiode, timetableConfigId, dateDebut, dateFin, ScholarityConfigId, type } = req.body;

    // Retrieve the timetable configuration
    const timetableConfig = await TimetableConfig.findById(timetableConfigId);
    if (!timetableConfig)
      return res.status(400).json({ message: "Timetable config not found" });

    // Ensure `sousperiode` is an array
    if (!Array.isArray(sousperiode)) {
      return res.status(400).json({ message: "sousperiode must be an array" });
    }

    // Retrieve classes based on the provided ScholarityConfigId and sousPeriodes
    let classList = await Classe.find({
      scholarityConfigId: ScholarityConfigId,
      "sousPeriodes.sousPeriodeId": { $in: sousperiode }, 
      Time: timetableConfig.isNightClasses ? "Soir" : "Jour",
    });

    console.log("Classes found:", classList);

    // Initialize an array to hold new Timetable objects
    let timetableArray = [];

    // Create a new MainPlanning document
    const mainPlanning = new MainPlannig({
      ScholarityConfigId,
      type: type,
    });
    const savedMainPlanning = await mainPlanning.save();

    // Create a Timetable for each class in the classList
    for (const classModel of classList) {
      for (const sousPeriode of classModel.sousPeriodes) {
        if (!sousperiode.includes(String(sousPeriode.sousPeriodeId))) continue;

        const timetable = new Timetable({
          config: timetableConfig,
          sousPeriodeId: sousPeriode.sousPeriodeId,
          class: classModel,
          sessions: [],
          ScholarityConfigId,
          DateDebut: dateDebut,
          DateFin: dateFin,
          mainPlanning: savedMainPlanning._id,
        });

        timetableArray.push(timetable);
      }
    }

    // Insert all generated timetables into the database
    const insertedTimeTables = await Timetable.insertMany(timetableArray);

    // Update the MainPlanning document to reference the inserted timetables
    savedMainPlanning.TimeTables.push(...insertedTimeTables.map((t) => t._id));
    savedMainPlanning.config = timetableConfig._id;
    await savedMainPlanning.save();

    // Update the TimetableConfig document to reference the MainPlanning
    timetableConfig.MainPlanning.push(savedMainPlanning._id);
    await timetableConfig.save();

    // Retrieve all timetables associated with the given ScholarityConfigId
    const timetableList = await Timetable.find({
      ScholarityConfigId,
      mainPlanning: savedMainPlanning._id,
    }).populate({
      path: "class",
      populate: {
        path: "sousPeriodes.sousPeriodeId",
        populate: {
          path: "teachings",
          populate: [
            {
              path: "subjectType",
              populate: { path: "salles" },
            },
            {
              path: "instructor",
              populate: { path: "planning" },
            },
          ],
        },
      },
    });

    // Prepare a list of available rooms (salles)
    const salleList = [];
    console.log("Timetable List:", timetableList);

    for (const timetableOne of timetableList) {
      for (const sousPeriode of timetableOne.class.sousPeriodes) {
        if (!sousperiode.includes(String(sousPeriode.sousPeriodeId))) continue;

        for (const teaching of sousPeriode.teachings) {
          console.log("Teaching:", teaching);

          const subjectType = await SubjectType.findById(teaching.subjectType);
          if (subjectType && subjectType.salles) {
            salleList.push(...subjectType.salles);
          }
        }
      }
    }

    // If the type is not 'auto', return the inserted timetables
    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables });
    }

    // Proceed with automatic timetable generation
    console.log("Available Rooms:", salleList);

    let timetableGenerator = new TimetableGenerator(
      timetableList,
      salleList,
      timetableConfig,
      savedMainPlanning
    );

    // Generate the sessions
    let result = timetableGenerator.generateSessions();

    if (result.success) {
      result.message = "Timetables created successfully";
    } else {
      result.message = "Timetables created with errors";
    }

    // Insert generated sessions into the database with mainPlanning reference
    const sessionList = await Session.insertMany(
      result.data.map((session) => ({
        ...session,
        mainPlanning: savedMainPlanning._id,
      }))
    );

    // Create attendance records for each session
    for (const session of sessionList) {
      const sessionFind = await Session.findById(session._id).populate("room");

      if (sessionFind && sessionFind.room) {
        const attendance = new AttendanceInstructor({
          session: sessionFind._id,
          bloc: sessionFind.room.bloc,
          salle: sessionFind.room._id,
          status: [],
          mainPlanning: savedMainPlanning._id,
        });
        await attendance.save();
      }
    }

    // Remove session data from the result object before sending the response
    delete result.data;

    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};


exports.getMainPlanningByConfigId = async (req, res) => {
  const { configId } = req.params

  try {
    const mainPlanning = await MainPlannig.find({
      ScholarityConfigId: configId,
    }).populate("TimeTables")

    return res.status(200).json(mainPlanning)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}

exports.getEmploiByMainPlannigID = async (req, res) => {
  const { PlannigId } = req.params

  try {
    const mainPlannig = await MainPlannig.findById(PlannigId).populate({
      path: "TimeTables",
      populate: {
        path: "class",
      },
    })
    return res.status(200).json(mainPlannig)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}
exports.voteMainPlaning = async (req, res) => {
  const user = req.user
  const { vote, mainPlaningId } = req.body

  try {
    const mainPlaning = await MainPlannig.findById(mainPlaningId)
    if (!mainPlaning) {
      return res.status(404).json({ message: "Main Planing not found" })
    }

    // Check if the user has already voted
    let userVote = await Reviou.findOne({
      mainPlaning: mainPlaning._id,
      userId: user._id,
    })

    if (userVote) {
      // Update the existing vote
      userVote.rate = vote
      await userVote.save()
    } else {
      // Create a new vote
      userVote = new Reviou({
        mainPlaning: mainPlaning._id,
        rate: vote,
        userId: user._id,
      })
      const savedReviouw = await userVote.save()

      // Add the new vote reference to the mainPlaning
      mainPlaning.revious.push(savedReviouw._id)
    }

    // Recalculate the average vote
    const revious = await Reviou.find({ mainPlaning: mainPlaning._id })
    const avgVote =
      revious.reduce((sum, rev) => sum + rev.rate, 0) / revious.length

    mainPlaning.vote = avgVote
    await mainPlaning.save()

    res.status(200).json(mainPlaning)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: error.message })
  }
}
exports.updateValidate = async (req, res) => {
  const { id } = req.params; 
  const { validate } = req.body; 

  try {
    const currentMainPlannig = await MainPlannig.findById(id);

    if (!currentMainPlannig) {
      return res.status(404).json({ message: 'MainPlannig not found.' });
    }

    if (validate === true) {
      const existingValidated = await MainPlannig.findOne({
        config: currentMainPlannig.config,
        validate: true,
      });

      if (existingValidated && existingValidated._id.toString() !== id) {
        await MainPlannig.findByIdAndUpdate(existingValidated._id, { validate: false });
      }
    }

    const updatedMainPlannig = await MainPlannig.findByIdAndUpdate(
      id,
      { validate },
      { new: true }
    );

    res.json({ message: 'Validate field updated successfully.', mainPlannig: updatedMainPlannig });
  } catch (error) {
    console.error('Error updating validate field:', error);
    res.status(500).json({ message: 'Error updating validate field.', error });
  }
};


exports.deleteMainPlannig = async function (req, res) {
  const { mainPlannigId } = req.params;

  try {
    // Step 1: Find the MainPlannig to delete
    const mainPlannig = await MainPlannig.findById(mainPlannigId);

    if (!mainPlannig) {
      return res.status(404).json({ error: "MainPlannig not found." });
    }

    const timetableIds = mainPlannig.TimeTables;

    await Session.deleteMany({ timetable: { $in: timetableIds } });

    await Timetable.deleteMany({ _id: { $in: timetableIds } });

    await MainPlannig.findByIdAndDelete(mainPlannigId);

    return res.json({ message: "MainPlannig and related Timetables and Sessions deleted successfully." });
  } catch (error) {
    console.error("Error deleting MainPlannig and related data:", error);
    return res.status(500).json({ error: "Failed to delete MainPlannig and related data." });
  }
};

exports.updateTimetableDatesByMainPlanning = async (req, res) => {
  const { mainPlanningId } = req.params;
  const { DateDebut, DateFin } = req.body;

  try {
    // Check if MainPlannig exists
    const mainPlanning = await MainPlannig.findById(mainPlanningId);
    if (!mainPlanning) {
      return res.status(404).json({ error: "MainPlannig not found" });
    }

    // Update DateDebut and DateFin for all associated Timetables
    await Timetable.updateMany(
      { mainPlaning: mainPlanningId },
      {
        ...(DateDebut && { DateDebut }),
        ...(DateFin && { DateFin }),
      }
    );

    // Fetch updated Timetables to return them in the response
    const updatedTimetables = await Timetable.find({ mainPlaning: mainPlanningId });

    return res.json({
      message: "Timetables updated successfully",
      updatedTimetables,
    });
  } catch (error) {
    console.error("Error updating timetables:", error);
    return res.status(500).json({ error: "Failed to update timetables" });
  }
};


exports.getValidatedMainPlannigs = async (req, res) => {
  const { scholarityConfigId } = req.params; 

  try {
    const validatedMainPlannigs = await MainPlannig.find({ 
      ScholarityConfigId: scholarityConfigId, 
      validate: true 
    })
    .populate({
      path: "TimeTables",
      populate: [
        { path: "config", model: "TimetableConfigFaculty",},
        { path: "class", model: "ClasseFaculty",select:"name"},
        { path: "sessions", model: "SessionFaculty" }
      ]
    });
    


    res.json({ data: validatedMainPlannigs });
  } catch (error) {
    console.error('Error fetching validated MainPlannigs:', error);
    res.status(500).json({ message: 'Error fetching validated MainPlannigs', error });
  }
};
