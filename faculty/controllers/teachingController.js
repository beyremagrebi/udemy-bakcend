const Teaching = require("../models/Teaching");

exports.getAll = function (req, res) {
    Teaching.find({})
        .populate({
            path: 'subjectType',
            populate: {
                path: 'subject',
            },
        })
        .populate({
            path: 'instructor',
            model: 'User',
        })
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        })
};

exports.getById = function (req, res) {
    Teaching.findById(req.params.id)
        .populate({
            path: 'subjectType',
            populate: {
                path: 'subject',
            },
        })
        .populate({
            path: 'instructor',
            model: 'User',
        })
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        })
};

exports.create = function async(req, res) {
    const teaching = new Teaching(req.body);
    teaching.save()
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.update = function (req, res) {
    Teaching.findByIdAndUpdate(req.params.id, req.body)
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.delete = function (req, res) {
    Teaching.findByIdAndDelete(req.params.id)
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.deleteAll = function (req, res) {
    Teaching.deleteMany({})
        .then(function (teaching) {
            res.json(teaching);
        })
        .catch(function (err) {
            res.send(err);
        });
};