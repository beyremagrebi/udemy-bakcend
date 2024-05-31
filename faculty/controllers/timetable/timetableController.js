const Timetable = require("../../models/timetable/Timetable");
const Session = require("../../models/timetable/Session");
const dayEnum = require("../../models/timetable/dayEnum");
const timetableHelper = require("./timetableHelper");
const Classe = require("../../models/Classe");

exports.getAll = function (req, res) {
    Timetable.find({})
        .then(function (timetable) {
            res.json(timetable);
        })
        .catch(function (err) {
            res.send(err);
        })
};

exports.create = function async(req, res) {
    const timetable = new Timetable(req.body);
    timetable.save()
        .then(function (timetable) {
            res.json(timetable);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.update = function (req, res) {
    Timetable.findByIdAndUpdate(req.query._id, req.body)
        .then(function (timetable) {
            res.json(timetable);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.delete = function (req, res) {
    Timetable.findByIdAndDelete(req.query._id)
        .then(function (timetable) {
            res.json(timetable);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.deleteAll = function (req, res) {
    Timetable.deleteMany({})
        .then(function (timetable) {
            res.json(timetable);
        })
        .catch(function (err) {
            res.send(err);
        });
};

exports.affectSessionsAutomatically = async function (req, res) {
    try {
        const {_id, professorList} = req.body;

        // TODO REMOVE
        await Timetable.deleteMany({});
        // TODO REMOVE
        await Session.deleteMany({});


        let classList = await Classe.find({_id: {$in: req.body.classList}});

        let timetableArray = [];

        for (const classModel of classList) {
            const timetable = new Timetable({
                startTime: '08:00',
                endTime: '17:00',
                days: [dayEnum.monday, dayEnum.tuesday, dayEnum.wednesday, dayEnum.thursday, dayEnum.friday],
                sessions: [],
                class: classModel,
                subject: _id,
                timetableSubjects: [],
            });

            timetableArray.push(timetable);
        }

        timetableArray = await Timetable.insertMany(timetableArray, {});

        let sessionArray = [];

        for (let timetable of timetableArray) {
            let currentClass = timetable.class;

            let availableDayTime = timetableHelper.getRandomAvailableDay(
                sessionArray,
                timetable.days
            );

            if (availableDayTime === null) {
                return res.status(400).json({message: 'No available time for session : ' + currentClass.name});
            }

            sessionArray.push({
                professor: currentClass.professor,
                day: availableDayTime.day,
                startTime: availableDayTime.time + ':00',
                endTime: (availableDayTime.time + 1) + ':00',
                timetable: (await timetable)._id,
            });
        }

        await Session.insertMany(sessionArray, {});

        return res.status(200).json(
            {
                message: 'Timetables created successfully',
                data: await Timetable.find({}),
            }
        );
    } catch (error) {
        return res.status(500).json({message: error.message});
    }
};

