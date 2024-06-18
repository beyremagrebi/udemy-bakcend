const timetableHelper = require("../../utils/timetableHelper");

const Timetable = require("../../models/timetable/Timetable");
const Session = require("../../models/timetable/Session");
const DayEnum = require("../../models/timetable/DayEnum");
const Classe = require("../../models/Classe");
const Salle = require("../../models/Salle");

exports.getAll = function (req, res) {
    Timetable.find({}).populate('class subject')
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
        const {_id} = req.body;

        // TODO REMOVE
        await Timetable.deleteMany({});
        // TODO REMOVE
        await Session.deleteMany({});


        let classList = await Classe.find({});

        let timetableArray = [];

        for (const classModel of classList) {
            const timetable = new Timetable({
                startTime: '08:00',
                endTime: '17:00',
                days: [DayEnum[0], DayEnum[1], DayEnum[2], DayEnum[3], DayEnum[4]],
                sessions: [],
                class: classModel,
                subject: _id,
                affectedSubjects: [],
            });

            timetableArray.push(timetable);
        }

        await Timetable.insertMany(timetableArray, {});

        let result = timetableHelper.generateSessions(
            await Timetable.find({}).populate({
                path: 'class',
                populate: {
                    path: 'teachings',
                    populate: [
                        {
                            path: 'subjectType',
                            populate: {path: 'subject'}
                        },
                        {
                            path: 'instructor',
                            populate: {path: 'planning'}
                        },
                    ]
                },
            }),
            await Salle.find({}),
        );

        if (result.success) {
            result.message = 'Timetables created successfully';
        } else {
            result.message = 'Timetables created with errors';
            // return res.status(500).json(result);
        }

        await Session.insertMany(result.data, {});

        delete result.data;

        return res.status(200).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({message: error.message});
    }
};

