const Session = require("../../models/timetable/Session")
const TimetableHelper = require("../../helpers/TimetableHelper")
const Timetable = require("../../models/timetable/Timetable")
const TimetableConfig = require("../../models/timetable/TimetableConfig")
const DayEnum = require("../../../enums/DayEnum")
const AttendanceInstructor = require("../../models/timetable/AttendanceInstructor")
const Salle = require("../../models/Salle") 
const MainPlannig = require("../../models/timetable/MainPlanning")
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
    const filteredSessions = sessions.filter(session => session.timetable.DateFin >= new Date() && session.timetable.mainPlaning.toString() === mainPlaning)

    if (filteredSessions.length > 0) {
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
    const { instructor, mainPlaning } = req.query;

    const mainPlannig = await MainPlannig.findById(mainPlaning);
    
    if (!mainPlannig || !mainPlannig.validate) {
      return res.status(400).json({ message: "MainPlaning is not validated or does not exist." });
    }

    // Find sessions by instructor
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

    // Filter sessions where timetable has validUntil date in the future and belongs to the validated MainPlannig
    const filteredSessions = sessions.filter(
      session =>
        session.timetable.DateFin >= new Date() &&
        session.timetable.mainPlaning.toString() === mainPlaning
    );

    if (filteredSessions.length > 0) {
      res.json(filteredSessions);
    } else {
      res.status(400).json({ message: "No valid sessions found for this instructor." });
    }
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: "An error occurred while fetching sessions.", error });
  }
};
exports.getPropostionsByInstructorID = async function (req, res) {
  try {
    const {ScholarityConfig} = req.params ;
    const { instructor } = req.query;

    const unvalidatedMainPlannigs = await MainPlannig.find({ScholarityConfigId:ScholarityConfig});


    const unvalidatedMainPlannigIds = unvalidatedMainPlannigs.map(mp => mp._id);

    const sessions = await Session.find({ instructor })
      .populate("subject subjectType instructor class room timetable")
      .populate({
        path: "timetable",
        match: { mainPlaning: { $in: unvalidatedMainPlannigIds } }, 
        populate: {
          path: "config",
        },
      })
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      });

    const filteredSessions = sessions.filter(session => session.timetable);

    if (filteredSessions.length > 0) {
      res.json(filteredSessions);
    } else {
      res.status(400).json({ message: "No session propositions found for this instructor." });
    }
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: "An error occurred while fetching propositions.", error });
  }
};


exports.getByCurrentUser = async function (req, res) {
  try {
    const user = req.user
    const {mainplannig} = req.query ;
    const timetable = await Timetable.findOne({ class: user.classe, mainplannig })

    console.log(timetable)

    // Find sessions by instructor
    const sessions = await Session.find({ timetable }).populate("subject subjectType instructor class room timetable")
      .populate({
        path: "subjectType",
        populate: { path: "subject" },
      })

    // Filter sessions where timetable has validUntil date in the future
    const filteredSessions = sessions.filter(session => session.timetable);

    res.json({filteredSessions })
  } catch (error) {
    console.log(error)
    return res.status(400).json(error)
  }
}
exports.getPlaningActuelByStudent = async function (req, res) {
  const { studentId } = req.params;

  try {
    // Step 1: Find the student by ID and populate their class
    const student = await User.findById(studentId).populate("classe");

    if (!student || !student.classe) {
      return res.status(404).json({ error: "Student or class not found" });
    }

    // Step 2: Find the validated MainPlanning
    const mainPlanning = await MainPlannig.findOne({ validate: true })
      .populate({
        path: "TimeTables",
        populate: {
          path: "sessions",
          populate: [
            { path: "instructor" },
            { path: "subject" },
            { path: "room" }
          ]
        }
      });

 

    const matchedTimetables = mainPlanning.TimeTables.filter((timetable) =>
      timetable.classes.includes(student.classe._id)
    );

 
    const sessions = matchedTimetables.flatMap((timetable) => timetable.sessions);

 

    return res.json({ sessions });
  } catch (error) {
    console.error("Error retrieving planning for student:", error);
    return res.status(500).json({ error: "Failed to retrieve planning" });
  }
};
exports.createOrUpdate = async function (req, res) {
  const {timetable} = req.body;

  try {
    console.log("timetable",timetable)
    let session;
    let savedSession;
    const planing = await Timetable.findById(timetable);
    console.log("plannig",planing)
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


