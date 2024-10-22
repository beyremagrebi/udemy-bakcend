const Session = require("../../models/timetable/Session")
const TimetableHelper = require("../../helpers/TimetableHelper")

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
    path: 'subjectType',
    populate: {
      path: 'subject',
    }
  })
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.getByTimetable = function(req, res) {
  Session.find({ timetable: req.query.timetable }).populate("subject subjectType instructor class room")
  .populate({
    path: 'timetable',
    populate: {
      path: 'config',
    }
  })
  .populate({
    path: 'subjectType',
    populate: {
      path: 'subject',
    }
  })
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.getByInstructor = function(req, res) {
  Session.find({ instructor: req.query.instructor }).populate("subject subjectType instructor class room timetable")
  .populate({
    path: 'subjectType',
    populate: {
      path: 'subject',
    }
  })
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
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