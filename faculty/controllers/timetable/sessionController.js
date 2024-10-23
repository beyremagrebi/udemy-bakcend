const Session = require("../../models/timetable/Session")
const TimetableHelper = require("../../helpers/TimetableHelper")
const Timetable = require("../../models/timetable/Timetable")

exports.getAll = function(req, res) {
  Session.find({})
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.getById = function(req, res) {
  Session.findById(req.params.id).populate("subject subjectType instructor class room")
    .populate({
      path: "subjectType",
      populate: {
        path: "subject",
      },
    })
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.getByTimetable = async function(req, res) {
  const { timetable } = req.query

  const resultTimetable = await Timetable.find({ _id: timetable, validUntil: { $gte: new Date() } })

  if (resultTimetable.length === 1) {
    Session.find({ timetable: resultTimetable[0] }).populate("subject subjectType instructor class room")
      .populate({
        path: "timetable",
        populate: {
          path: "config",
        },
      })
      .populate({
        path: "subjectType",
        populate: {
          path: "subject",
        },
      })
      .then(function(session) {
        res.json(session)
      })
      .catch(function(err) {
        console.log(err)
        return res.status(400).send(err)
      })
  } else if (resultTimetable.length > 1) {
    return res.status(400).send("Multiple timetables were found")
  } else {
    return res.status(400).send("Timetable not found")
  }
}

exports.getByInstructor = async function(req, res) {
  try {
    const { instructor } = req.query

    // Find sessions by instructor
    const sessions = await Session.find({ instructor }).populate("subject subjectType instructor class room timetable")
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      })

    // Filter sessions where timetable has validUntil date in the future
    const filteredSessions = sessions.filter(session => session.timetable.validUntil >= new Date())

    if (filteredSessions.length > 0) {
      res.json(filteredSessions)
    } else {
      res.status(400).send("No valid sessions found for this instructor")
    }
  } catch (err) {
    console.log(err)
    return res.status(400).send(err)
  }
}


exports.createOrUpdate = async function async(req, res) {
  let session = req.params.id ?
    await Session.findById(req.params.id) :
    new Session(req.body)

  if (req.params.id) await session.set(req.body)

  // Check if the room is available
  if (!await TimetableHelper.checkSessionAvailability(res, session)) {
    return
  }

  session.save()
    .then(async function(session) {
      return res.json({
        data: await session.populate(
          "subject subjectType instructor class room",
        ),
      })
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.delete = function(req, res) {
  Session.findByIdAndDelete(req.params.id)
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.deleteAll = function(req, res) {
  Session.deleteMany()
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}