const Session = require("../../models/timetable/Session")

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
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.getByInstructor = function(req, res) {
  Session.find({ instructor: req.query.instructor }).populate("subject subjectType instructor class room")
    .then(function(session) {
      res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.create = function async(req, res) {
  const session = new Session(req.body)

  // TimetableHelper.check

  session.save()
    .then(function(session) {
      console.log("Session created")
      return res.json(session)
    })
    .catch(function(err) {
      console.log(err)
      return res.status(400).send(err)
    })
}

exports.update = function(req, res) {
  Session.findByIdAndUpdate(req.params.id, req.body)
    .then(function(session) {
      res.json(session)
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