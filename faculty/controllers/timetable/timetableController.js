const timetableHelper = require("../../utils/timetableHelper")

const Timetable = require("../../models/timetable/Timetable")
const Session = require("../../models/timetable/Session")
const Classe = require("../../models/Classe")
const Salle = require("../../models/Salle")
const TimetableConfig = require("../../models/timetable/TimetableConfig")

const DayEnum = require("../../models/timetable/DayEnum")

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
    // TODO REMOVE
    await Timetable.deleteMany({})
    // TODO REMOVE
    await Session.deleteMany({})


    let classList = await Classe.find({})

    let timetableArray = []

    for (const classModel of classList) {
      const timetable = new Timetable({
        timetableConfig: new TimetableConfig({
          startTime: "08:00",
          endTime: "17:00",
          days: [
            DayEnum.MONDAY,
            DayEnum.TUESDAY,
            DayEnum.WEDNESDAY,
            DayEnum.THURSDAY,
            DayEnum.FRIDAY,
          ],
          pauseList: [
            { start: "10:00", end: "10:05" },
            { start: "11:35", end: "12:15" },
            { start: "13:45", end: "13:50" },
            { start: "15:20", end: "15:25" },
          ],
          sessionDurationInMin: 90,
        }),
        class: classModel,
        sessions: [],
      })

      timetableArray.push(timetable)
    }

    await Timetable.insertMany(timetableArray, {})

    let result = timetableHelper.generateSessions(
      await Timetable.find({}).populate({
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
      }),
      await Salle.find({}),
    )

    if (result.success) {
      result.message = "Timetables created successfully"
    } else {
      result.message = "Timetables created with errors"
      // return res.status(500).json(result);
    }

    await Session.insertMany(result.data, {})

    delete result.data

    return res.status(200).json(result)
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: error.message })
  }
}

