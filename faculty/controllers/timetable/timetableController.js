const Timetable = require("../../models/timetable/Timetable")
const Session = require("../../models/timetable/Session")
const Classe = require("../../models/Classe")
const Salle = require("../../models/Salle")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const AttendanceInstructor = require("../../models/timetable/AttendanceInstructor")

const { ErrorResponse } = require("../../../utils/response")
const TimetableGenerator = require("../../helpers/TimetableGenerator")

exports.getAll = function(req, res) {
  Timetable.find({}).populate("class")
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.getByClass = function(req, res) {
  Timetable.find({ class: req.query.class, validUntil: { $gte: new Date() } }).populate("class")
    .populate("class")
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.create = function async(req, res) {
  const timetable = new Timetable(req.body)
  timetable.save()
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.update = function(req, res) {
  Timetable.findByIdAndUpdate(req.params.id, req.body)
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.delete = function(req, res) {
  Timetable.findByIdAndDelete(req.params.id)
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.deleteAll = function(req, res) {
  Timetable.deleteMany({})
    .then(function(timetable) {
      res.json(timetable)
    })
    .catch(function(err) {
      res.send(err)
    })
}

exports.affectSessionsAutomatically = async function(req, res) {
  try {
    const { timetableConfigId, validUntil } = req.body

    const timetableConfig = await TimetableConfig.findById(timetableConfigId)

    if (!timetableConfig) return res.status(400).json(new ErrorResponse("Timetable config not found"))

    // TODO REMOVE
    await Timetable.deleteMany({})
    // TODO REMOVE
    await Session.deleteMany({})

    let classList = await Classe.find({})

    let timetableArray = []

    for (const classModel of classList) {
      const timetable = new Timetable({
        config: timetableConfig,
        class: classModel,
        sessions: [],
        validUntil,
      })

      timetableArray.push(timetable)
    }

    await Timetable.insertMany(timetableArray, {})

    const timetableList = await Timetable.find({}).populate({
      path: "class",
      populate: {
        path: "teachings",
        populate: [
          {
            path: "subjectType",
            populate: { path: "subject" },
          },
          {
            path: "instructor",
            populate: { path: "planning" },
          },
        ],
      },
    })

    const salleList = await Salle.find({})

    let timetableGenerator = new TimetableGenerator(
      timetableList,
      salleList,
      timetableConfig,
    )

    let result = timetableGenerator.generateSessions()

    if (result.success) {
      result.message = "Timetables created successfully"
    } else {
      result.message = "Timetables created successfully"
      // result.message = "Timetables created with errors"
      // return res.status(500).json(result);
    }


    const sessionList = await Session.insertMany(result.data, {})
    console.log("result", result.data)
          
          
          // validuntil : 15/01/2025 ---- timestamps : 23/10/2024 
    for (const session of sessionList) {
      const attendance = new AttendanceInstructor({
        session: session._id,
        bloc: session.room.bloc,
        salle: session.room,
        status: {
          presence: "Neutre",
        },
      })
      await attendance.save()
    }

    delete result.data

    return res.status(200).json(result)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}

