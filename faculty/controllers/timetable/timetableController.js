const Timetable = require("../../models/timetable/Timetable")
const Session = require("../../models/timetable/Session")
const Classe = require("../../models/Classe")
const Salle = require("../../models/Salle")
const TimetableConfig = require("../../models/timetable/TimetableConfig")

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
  Timetable.find({ class: req.query.class })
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
    const { timetableConfigId, parcourId } = req.body

    const timetableConfig = await TimetableConfig.findById(timetableConfigId)

    if (!timetableConfig) return res.status(400).json(new ErrorResponse("Timetable config not found"))

    // Find classes based on parcourId
    let classList = await Classe.find({ parcour: parcourId })

    if (!classList) return res.status(400).json(new ErrorResponse("Parcour not found"))
    if (classList.length === 0) return res.status(400).json(new ErrorResponse("Parcour has no classes"))

    // Extract class IDs from classList
    let classIds = classList.map(c => c._id)

    // Find timetables associated with the classes
    let oldTimetableList = await Timetable.find({})

    // Extract timetable IDs from oldTimetableList
    let timetableIds = oldTimetableList.map(t => t._id)

    // Delete all timetables associated with the classes
    await Timetable.deleteMany({ class: { $in: classIds } })

    // Delete all sessions associated with the timetables
    await Session.deleteMany({ timetable: { $in: timetableIds } })

    let timetableArray = []

    for (const classModel of classList) {
      const timetable = new Timetable({
        config: timetableConfig,
        class: classModel,
        sessions: [],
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
      result.message = "Timetables created with errors"
      // return res.status(500).json(result);
    }

    await Session.insertMany(result.data, {})
    console.log("result",result.data)

    delete result.data

    return res.status(200).json(result)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}

