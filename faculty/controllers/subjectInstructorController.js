const SubjectInstructor = require("../models/SubjectInstructor");

exports.getAll = function (req, res) {
    SubjectInstructor.find({}).populate('subject instructor')
        .then(function (subjectInstructor) {
            res.json(subjectInstructor);
        })
        .catch(function (err) {
            res.send(err);
        })
};

exports.create = function async(req, res) {
    const subjectInstructor = new SubjectInstructor(req.body);
    subjectInstructor.save()
        .then(function (subjectInstructor) {
            res.json(subjectInstructor);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.update = function (req, res) {
    SubjectInstructor.findByIdAndUpdate(req.query._id, req.body)
        .then(function (subjectInstructor) {
            res.json(subjectInstructor);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.delete = function (req, res) {
    SubjectInstructor.findByIdAndDelete(req.query._id)
        .then(function (subjectInstructor) {
            res.json(subjectInstructor);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.deleteAll = function (req, res) {
    SubjectInstructor.deleteMany({})
        .then(function (subjectInstructor) {
            res.json(subjectInstructor);
        })
        .catch(function (err) {
            res.send(err);
        });
};