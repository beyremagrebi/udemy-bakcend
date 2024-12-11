const Session = require("../../models/timetable/Session")
const TimetableHelper = require("../../helpers/TimetableHelper")
const Timetable = require("../../models/timetable/Timetable")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const DayEnum = require("../../../enums/DayEnum")
const AttendanceInstructor = require("../../models/timetable/AttendanceInstructor")
const Salle = require("../../models/Salle") 
const MainPlannig = require("../../models/timetable/MainPlanning")
const User = require("../../../global/models/User")
exports.getAll = function (req, res) {
  Session.find({})
    .then(function (session) {
      res.json(session)
    })
    .catch(function (error) {
      console.log(error)
      return res.status(400).json(error)
    })
}

exports.getById = function (req, res) {
  Session.findById(req.params.id).populate("subject subjectType instructor class room")
    .populate({
      path: "subjectType",
      populate: {
        path: "subject",
      },
    })
    .then(function (session) {
      res.json(session)
    })
    .catch(function (error) {
      console.log(error)
      return res.status(400).json(error)
    })
}

exports.getByTimetable = async function (req, res) {
  const { timetable, mainPlaning } = req.query

  const resultTimetable = await Timetable.find({ _id: timetable, DateFin: { $gte: new Date() }, mainPlaning: mainPlaning })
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
      .then(function (session) {
        res.json(session)
      })
      .catch(function (error) {
        console.log(error)
        return res.status(400).json(error)
      })
  } else if (resultTimetable.length > 1) {
    return res.status(400).json({ message: "Multiple timetables were found" })
  } else {
    return res.status(400).json({ message: "Timetable not found" })
  }
}

exports.getByInstructor = async function (req, res) {
  try {
    const { instructor, mainPlaning } = req.query

    // Find sessions by instructor
    const sessions = await Session.find({ instructor }).populate("subject subjectType instructor class room timetable")
      .populate({
        path: "timetable",
        populate: {
          path: "config",
        },
      })
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      })
    // Filter sessions where timetable has validUntil date in the future
    const filteredSessions = sessions?.filter(session => session?.timetable?.DateFin >= new Date() && session?.timetable?.mainPlaning?.toString() === mainPlaning)
    
    if (filteredSessions?.length > 0) {
      res.json(filteredSessions)
    } else {
      res.status(400).json({ message: "No valid sessions found for this instructor" })
    }
  } catch (error) {
    console.log(error)
    return res.status(400).json(error)
  }
}
exports.getPlaningActuelByInstructorID = async function (req, res) {
  try {
    const { instructor } = req.params;

    const mainPlannig = await MainPlannig.findOne({ validate: true });

 

    const sessions = await Session.find({ instructor })
      .populate("subject subjectType instructor class room timetable")
      .populate({
        path: "timetable",
        populate: {
          path: "config",
        },
      })
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      });

    const filteredSessions = sessions?.filter(
      session =>
        session.timetable &&
        session.timetable.DateFin >= new Date() && 
        session.timetable.mainPlaning && 
        session.timetable.mainPlaning.toString() === mainPlannig?._id.toString() 
    );


    return  res.json({
        mainPlannig,
        timetables: mainPlannig?.TimeTables,
        sessions: filteredSessions,
      });
    
  } catch (error) {
    console.error("Error fetching sessions for instructor:", error);
    return res.status(500).json({ message: "An error occurred while fetching sessions.", error });
  }
};
exports.getByCurrentUser = async function (req, res) {
  try {
    const user = req.user
    const {mainplannig} = req.query ;
    const timetable = await Timetable.find({ class: user.classe, MainPlannig:mainplannig })
     
    console.log(timetable)

    // Find sessions by instructor
    const sessions = await Session.find({ timetable }).populate("subject subjectType instructor class room timetable")
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      })

    // Filter sessions where timetable has validUntil date in the future
    const filteredSessions = sessions.filter(session => session.timetable);
      console.log(filteredSessions,"filteredSessions")
    res.json({filteredSessions })
  } catch (error) {
    console.log(error)
    return res.status(400).json(error)
  }
}


exports.getPlaningActuelByStudent = async function (req, res) {
  try {
    const {studentId} = req.params
    const {mainplannig} = req.query ;
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    console.log(student.classe._id)
    const timetable = await Timetable.find({ class: student.classe._id, mainPlaning: mainplannig });
      
    console.log(timetable)

    const sessions = await Session.find({ timetable }).populate("subject subjectType instructor class room")
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      }) .populate({
        path: "timetable",
        populate: { path: "config" },
      })

    const filteredSessions = sessions.filter(session => session.timetable);
     console.log("filteredSessions",filteredSessions)
    res.json({filteredSessions })
  } catch (error) {
    console.log(error)
    return res.status(400).json(error)
  }
}
exports.getMainPlannigByResponsable = async function (req, res) {
  try {
    const { studentId } = req.params;
    const { ScholarityConfig } = req.query;

    // Find the student by ID
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const mainPlannig = await MainPlannig.findOne({ validate: true, ScholarityConfigId: ScholarityConfig });
    if (!mainPlannig) {
      return res.status(404).json({ message: "No validated MainPlannig found for the given ScholarityConfig" });
    }

    const timetable = await Timetable.findOne({ class: student.classe._id, mainPlaning: mainPlannig._id });
    if (!timetable) {
      return res.status(404).json({ message: "Timetable not found for the student's class" });
    }

    const sessions = await Session.find({ timetable: timetable._id })
      .populate("subject subjectType instructor class room")
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      })
      .populate({
        path: "timetable",
        populate: { path: "config" },
      });

    const filteredSessions = sessions.filter(session => session.timetable);

    res.json({ filteredSessions });
  } catch (error) {
    console.error("Error in getMainPlannigByResponsable:", error);
    return res.status(400).json({ message: "An error occurred", error });
  }
};
exports.createOrUpdate = async function (req, res) {
  const {timetable} = req.body;
  try {
    let session;
    let savedSession;
    const planing = await Timetable.findById(timetable);
    if(!planing) return res.status(404).json({message:"Planing not found"});

    // Check if we're updating an existing session
    if (req.query.id) {
      session = await Session.findById(req.query.id);

      // If no session is found, return an error
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Update the session with the request body data
      session.set(req.body);
    
    // Save the session
    await session.save();
    } else {
      // Create a new session
      const newSession = new Session(req.body).populate("room");
      
      console.log("session.room",req.body.room)
      savedSession = await (await newSession).save();
      planing.sessions.push(savedSession._id);
      await savedSession.save();
      if (!await TimetableHelper.checkSessionAvailability(res, savedSession)) {
        await savedSession.deleteOne();
        return;
      }
      await planing.save()
      const ROOOM = await Salle.findById(req.body.room)
      const attendance = new AttendanceInstructor({
        session: savedSession._id,
        bloc:ROOOM.bloc,
        salle: ROOOM._id,
        mainPlaning: req.body.mainPlannig,
        status: [],
      });
      await attendance.save();
    }
    if (req.query.id) {
             // Check if the room is available
             if (!await TimetableHelper.checkSessionAvailability(res, session)) {
              return;
            }
    }

    // Populate and return the response
    return res.json({
      data: session ? await session.populate(
        "subject subjectType instructor class room"
      ) : await savedSession.populate(
        "subject subjectType instructor class room"
      ) 
    });
  } catch (error) {
    console.error(error);
    return res.status(400).json({
      message: "Something went wrong!",
      error: error.message,
    });
  }
};
exports.delete = function (req, res) {
  Session.findByIdAndDelete(req.params.id)
    .then(function (session) {
      res.json(session)
    })
    .catch(function (error) {
      console.log(error)
      return res.status(400).json(error)
    })
}

exports.deleteAll = function (req, res) {
  Session.deleteMany()
    .then(function (session) {
      res.json(session)
    })
    .catch(function (error) {
      console.log(error)
      return res.status(400).json(error)
    })
}


