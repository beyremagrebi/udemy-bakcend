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
  const { ScholarityConfigId } = req.query;
  console.log("enter to the function")
  Timetable.find({ ScholarityConfigId })
    .populate("class")
    .populate({
      path: "config"
    })
    .then(function (timetable) {

      res.json(timetable);
    })
    .catch(function (err) {
      res.status(500).send(err);
    });
};

exports.getByClass = function (req, res) {
  Timetable.find({ class: req.query.class, validUntil: { $gte: new Date() } }).populate("class config")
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
  timetable.save()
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
    const { timetableConfigId, dateDebut, dateFin, ScholarityConfigId, type } = req.body

    const timetableConfig = await TimetableConfig.findById(timetableConfigId)

    if (!timetableConfig) return res.status(400).json(new ErrorResponse("Timetable config not found"))


    let classList = await Classe.find({ scholarityConfigId: ScholarityConfigId })
    console.log(classList)

    let timetableArray = []
    const mainPlannig = new MainPlannig({
      ScholarityConfigId,
      type: type
    });
    const savedMainPlaning = await mainPlannig.save();

    for (const classModel of classList) {
      const timetable = new Timetable({
        config: timetableConfig,
        class: classModel,
        sessions: [],
        ScholarityConfigId,
        DateDebut: dateDebut,
        DateFin: dateFin,
        mainPlaning: savedMainPlaning._id
      })

      timetableArray.push(timetable)
      console.log(timetable)
    }

    const insertedTimeTables = await Timetable.insertMany(timetableArray, {})
    const Timetables = await TimetableConfig.findById(timetableConfig)
    if (!Timetables) {
      return res.status(404).json({ message: "Timetable not found" })
    }
    savedMainPlaning.TimeTables.push(...insertedTimeTables.map(t => t._id));
    savedMainPlaning.config = Timetables._id;
    await savedMainPlaning.save();
    Timetables.MainPlanning.push(savedMainPlaning._id)
    await Timetables.save()

    // Timetables.TimeTablesss.push(...insertedTimeTables.map(t => t._id));
    // await Timetables.save();
    const timetableList = await Timetable.find({ ScholarityConfigId }).populate({
      path: "class",
      populate: {
        path: "teachings",
        populate: [
          {
            path: "subjectType",
            populate: { path: "subject", path: "salles" },
          },
          {
            path: "instructor",
            populate: { path: "planning" },
          },
        ],
      },
    })
    const salleList = [];
    console.log("timetableList.class", timetableList)
    for (const timetableOne of timetableList) {
      for (const teaching of timetableOne.class.teachings) {
        console.log("timetableOne.class.teachings", timetableOne.class.teachings)
        const subjectType = await SubjectType.findById(teaching.subjectType)
        salleList.push(...subjectType.salles)
      }
    }
    if (type !== "auto") {
      return res.status(201).json({ insertedTimeTables })
    }

    console.log("saleeeeeeeeeeeeeeess-", salleList)

    let timetableGenerator = new TimetableGenerator(
      timetableList,
      salleList,
      timetableConfig,
    )

    let result = timetableGenerator.generateSessions()

    if (result.success) {
      result.message = "Timetables created successfully"
    } else {
      result.message = "Timetables created with errors"
    }

    const sessionList = await Session.insertMany(result.data, {})


    for (const session of sessionList) {
      const sessionFind = await Session.findById(session._id).populate("room")
      const attendance = new AttendanceInstructor({
        session: sessionFind._id,
        bloc: sessionFind.room.bloc,
        salle: sessionFind.room._id,
        status: [],
      })
      await attendance.save()
    }

    delete result.data

    return res.status(result.success ? 200 : 400).json(result)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}


exports.getMainPlanningByConfigId = async (req, res) => {
  const { configId } = req.params

  try {
    const mainPlanning = await MainPlannig.find({ ScholarityConfigId: configId })

    return res.status(200).json(mainPlanning);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};

exports.getEmploiByMainPlannigID = async (req, res) => {
  const { PlannigId } = req.params;

  try {

    const mainPlannig = await MainPlannig.findById(PlannigId)
      .populate({
        path: 'TimeTables',
        populate: {
          path: 'class', // Assuming each TimeTable has a `class` field you want to populate
        },
      });
    return res.status(200).json(mainPlannig);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};
exports.voteMainPlaning = async (req, res) => {
  const user = req.user;
  const { vote, mainPlaningId } = req.body
  try {
    const mainPlaning = await MainPlannig.findById(mainPlaningId);
    if (!mainPlaning) return res.status(404).json({ message: "Main Planing not found" });
    const newReviouw = new Reviou({
      mainPlaning: mainPlaning._id,
      rate: vote,
      userId: user._id
    });
    const savedReviouw = await newReviouw.save();
    mainPlaning.revious.push(savedReviouw._id);
    await mainPlaning.save();
    let avg = 0;
    for (const revi of mainPlaning.revious) {
      const reviFind = await Reviou.findById(revi);
      if (reviFind) {
        avg += reviFind.rate;
      }
    }
    mainPlaning.vote = avg / mainPlaning.revious.length;
    await mainPlaning.save();
    res.status(200).json(mainPlaning);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
}
