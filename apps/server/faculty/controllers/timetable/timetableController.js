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
    const { Mainsousperiode, timetableConfigId, dateDebut, dateFin, ScholarityConfigId, type } = req.body;
    console.log("Mainsousperiode", Mainsousperiode);
    // Step 1: Retrieve timetable configuration
    const timetableConfig = await TimetableConfig.findById(timetableConfigId);
    if (!timetableConfig) return res.status(400).json({ message: "Timetable config not found" });
    // Step 2: Validate sousperiode as an array
    if (!Array.isArray(Mainsousperiode)) {
      return res.status(400).json({ message: "sousperiode must be an array" });
    }
    // Step 3: Retrieve classes based on ScholarityConfigId and sousPeriodes
    const classList = await Classe.find({
      scholarityConfigId: ScholarityConfigId,
      "sousPeriodes.sousPeriodeId": { $in: Mainsousperiode },
      Time: timetableConfig.isNightClasses ? "Soir" : "Jour",
    });
    console.log("Classes found:", classList);
    // Step 4: Create a MainPlanning document
    const mainPlanning = new MainPlannig({
      ScholarityConfigId,
      type,
    });
    const savedMainPlanning = await mainPlanning.save();
    // Step 5: Generate timetables for each class (one timetable per class)
    const timetableMap = new Map(); // Pour regrouper les sous-périodes par classe
    classList.forEach((classModel) => {
      const filteredSousPeriodes = classModel.sousPeriodes.filter(sousPeriode =>
        Mainsousperiode.includes(String(sousPeriode.sousPeriodeId))
      );
      if (filteredSousPeriodes.length > 0) {
        // Ajouter les sous-périodes filtrées à la classe correspondante
        if (!timetableMap.has(classModel._id)) {
          timetableMap.set(classModel._id, {
            class: classModel,
            sousPeriodes: filteredSousPeriodes,
          });
        } else {
          // Si la classe existe déjà dans la map, ajouter les sous-périodes supplémentaires
          timetableMap.get(classModel._id).sousPeriodes.push(...filteredSousPeriodes);
        }
      }
    });
    // Créer une seule Timetable par classe
    const timetableArray = [];
    timetableMap.forEach((value) => {
      const { class: classModel, sousPeriodes } = value;
      timetableArray.push(new Timetable({
        config: timetableConfig,
        sousPeriodeId: sousPeriodes[0].sousPeriodeId, // Utiliser la première sous-période comme référence
        class: classModel,
        sessions: [],
        ScholarityConfigId,
        DateDebut: dateDebut,
        DateFin: dateFin,
        mainPlaning: savedMainPlanning._id,
      }));
    });
    // Step 6: Insert timetables and update MainPlanning
    const insertedTimeTables = await Timetable.insertMany(timetableArray);
    savedMainPlanning.TimeTables.push(...insertedTimeTables.map(t => t._id));
    await savedMainPlanning.save();
    // Step 7: Update TimetableConfig to reference MainPlanning
    timetableConfig.MainPlanning.push(savedMainPlanning._id);
    await timetableConfig.save();
    // Step 8: Retrieve populated timetables
    const timetableList = await Timetable.find({
      ScholarityConfigId,
      sousPeriodeId: { $in: Mainsousperiode },
      mainPlaning: savedMainPlanning._id,
    }).populate({
      path: "class",
      populate: {
        path: "sousPeriodes",
        match: { sousPeriodeId: { $in: Mainsousperiode } }, // Ensure only matching sousPeriodes are included
        populate: {
          path: "teachings",
          populate: [
            { path: "subjectType", populate: { path: "subject" } },
            { path: "instructor", populate: { path: "planning" } },
          ],
        },
      },
    });
    // Step 9: Filter timetables to include only the first sousPeriode
    const filteredTimetableList = timetableList.map((timetable) => {
      const timetableObject = timetable.toObject({ getters: true, virtuals: false });
      const filteredClass = { ...timetableObject.class };
      console.log("Filtrage des sousPériodes pour la classe :", filteredClass.name);
      // Vérification de la structure de sousPeriodes
      console.log("sousPeriodes avant filtrage :", filteredClass.sousPeriodes);
      // Ajouter les teachings à chaque sousPeriode
      filteredClass.sousPeriodes = filteredClass.sousPeriodes?.map((sousPeriode) => {
        return {
          ...sousPeriode,
          teachings: sousPeriode.teachings || [], // Assurer que teachings existe
        };
      });
      // Filtrer les sousPeriodes en fonction de MainSousPeriodes
      filteredClass.sousPeriodes = filteredClass.sousPeriodes?.filter((sousPeriode) => {
        console.log("ID de sousPeriode:", sousPeriode.sousPeriodeId, "Type de ID de sousPeriode:", typeof sousPeriode.sousPeriodeId);
        console.log("ID dans Mainsousperiode:", Mainsousperiode, "Type de Mainsousperiode:", typeof Mainsousperiode);
        return Mainsousperiode.includes(sousPeriode.sousPeriodeId.toString());
      });
      // Log des sousPériodes après filtrage
      console.log("sousPeriodes après filtrage :", filteredClass.sousPeriodes);
      // Si aucune sousPériode n'est trouvée, on log cette information
      if (filteredClass.sousPeriodes.length === 0) {
        console.log("Aucune sousPeriode correspondante trouvée pour cette classe.");
      } else {
        // Prendre uniquement la première sousPeriode
        filteredClass.sousPeriodes = [filteredClass.sousPeriodes[0]];
        console.log("Première sousPeriode sélectionnée :", filteredClass.sousPeriodes);
      }
      return { ...timetableObject, class: filteredClass };
    });
    // Step 10: Collect available rooms
    const salleList = await getAvailableRooms(filteredTimetableList);
    // Step 11: Handle type and session generation
    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables });
    }
    const timetableGenerator = new TimetableGenerator(filteredTimetableList, salleList, timetableConfig, savedMainPlanning);
    const result = timetableGenerator.generateSessions();
    if (result.success) {
      result.message = "Timetables created successfully";
    } else {
      result.message = "Timetables created with errors";
    }
    // Step 12: Insert generated sessions and create attendance records
    await processGeneratedSessions(result.data, savedMainPlanning);
    // Remove session data from the result object before sending the response
    delete result.data;
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Helper function to collect available rooms
async function getAvailableRooms(timetableList) {
  const salleList = [];
  for (const timetableOne of timetableList) {
    for (const sousPeriode of timetableOne.class.sousPeriodes) {
      for (const teaching of sousPeriode.teachings) {
        const subjectType = await SubjectType.findById(teaching.subjectType);
        if (subjectType && subjectType.salles) {
          salleList.push(...subjectType.salles);
        }
      }
    }
  }
  console.log("salleList", salleList)
  return salleList;
}

// Helper function to process generated sessions
async function processGeneratedSessions(sessions, savedMainPlanning) {
  const sessionList = await Session.insertMany(
    sessions.map(session => ({
      ...session,
      mainPlaning: savedMainPlanning._id,
    }))
  );

  for (const session of sessionList) {
    const sessionFind = await Session.findById(session._id).populate("room");

    if (sessionFind && sessionFind.room) {
      const attendance = new AttendanceInstructor({
        session: sessionFind._id,
        bloc: sessionFind.room.bloc,
        salle: sessionFind.room._id,
        status: [],
        mainPlaning: savedMainPlanning._id,
      });
      await attendance.save();
    }
  }
}


exports.getMainPlanningByConfigId = async (req, res) => {
  const { configId } = req.params
  const { limit, page, vote, type, dateDebut, dateFin,sousPeriode } = req.query;
  try {
    // Build the base query
    let query = { ScholarityConfigId: configId };

    if (vote) {
      query.vote = Number(vote);
    }

    if (type) {
      query.type = type;
    }

    // Prepare timetable subquery for date range and sousPeriode
    let timetableQuery = {};
    if (dateDebut) {
      timetableQuery.DateDebut = { $gte: new Date(dateDebut) };
    }
    if (dateFin) {
      timetableQuery.DateFin = { $lte: new Date(dateFin) };
    }
    if (sousPeriode) {
      timetableQuery.sousPeriodeId = sousPeriode;
    }

    // If any timetable filters are applied, add them to the main query
    if (Object.keys(timetableQuery).length > 0) {
      query.TimeTables = {
        $in: await Timetable.find(timetableQuery).distinct('_id')
      };
    }
    const mainPlanning = await MainPlannig.find(query)
      .populate({
        path: "TimeTables",
        populate: [
          { path: "config" },
          { path: "class", select: "name" }
        ],
      })
      .populate({
        path: "revious",
        populate: {
          path: "userId",
          select: "_id"
        },
        select: "rate userId"
      }).skip((page - 1) * limit)
      .limit(limit);
    const totalMainPlannings = await MainPlannig.countDocuments(query)
    return res.status(200).json({
      data: mainPlanning,
      totalPages: Math.ceil(totalMainPlannings / limit),
      currentPage: Number(page),
    })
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
          { path: "config", model: "TimetableConfigFaculty", },
          { path: "class", model: "ClasseFaculty", select: "name" },
          { path: "sessions", model: "SessionFaculty" }
        ]
      });
    res.json({ data: validatedMainPlannigs });
  } catch (error) {
    console.error('Error fetching validated MainPlannigs:', error);
    res.status(500).json({ message: 'Error fetching validated MainPlannigs', error });
  }
};
