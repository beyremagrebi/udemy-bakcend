const Session = require("../../../../models/scholarity/faculty/emploie/session");
const Classroom = require("../../../../models/scholarity/faculty/Salle");

const Classes = require("../../../../models/scholarity/faculty/Classe");
const subjectType = require("../../../../models/scholarity/faculty/SubjectType");
const User = require("../../../../models/User");

const generateTimeTableManually = async (req, res) => {
  const {
    sessionName,
    date,
    day,
    startTime,
    endTime,
    timetable,
    salle,
    profe,
    classe,
    typeSubject,
  } = req.body;

  try {
    // Find the classroom by ID and populate its sessions
    const classroom = await Classroom.findById(salle).populate("avaibility");
    if (!classroom) {
      return res.status(404).json({ error: "Classroom not found." });
    }

    // Check for conflicting session in the classroom
    const classroomConflictingSession = classroom.avaibility.find((session) => {
      return (
        session.date === date &&
        session.day === day &&
        ((session.startTime >= startTime && session.startTime < endTime) ||
          (session.endTime > startTime && session.endTime <= endTime) ||
          (session.startTime <= startTime && session.endTime >= endTime))
      );
    });
    if (classroomConflictingSession) {
      return res.status(400).json({
        error: "Conflicting session already exists in the classroom.",
      });
    }

    // Find the professor by ID and populate its sessions
    const professor = await User.findById(profe).populate("avaibility");
    if (!professor) {
      return res.status(404).json({ error: "Professor not found." });
    }

    // Check for conflicting session in the professor's schedule
    const professorConflictingSession = professor.avaibility.find((session) => {
      return (
        session.date === date &&
        session.day === day &&
        ((session.startTime >= startTime && session.startTime < endTime) ||
          (session.endTime > startTime && session.endTime <= endTime) ||
          (session.startTime <= startTime && session.endTime >= endTime))
      );
    });
    if (professorConflictingSession) {
      return res.status(400).json({
        error:
          "Conflicting session already exists in the professor's schedule.",
      });
    }

    // Find the class by ID and populate its sessions
    const classInstance = await Classes.findById(classe).populate("avaibility");
    if (!classInstance) {
      return res.status(404).json({ error: "Class not found." });
    }

    // Check for conflicting session in the class schedule
    const classConflictingSession = classInstance.avaibility.find((session) => {
      return (
        session.date === date &&
        session.day === day &&
        ((session.startTime >= startTime && session.startTime < endTime) ||
          (session.endTime > startTime && session.endTime <= endTime) ||
          (session.startTime <= startTime && session.endTime >= endTime))
      );
    });
    if (classConflictingSession) {
      return res.status(400).json({
        error: "Conflicting session already exists in the class schedule.",
      });
    }

    // Find the subject type by ID and populate its sessions
    const subjectTypeInstance = await subjectType
      .findById(typeSubject)
      .populate("avaibility");
    if (!subjectTypeInstance) {
      return res.status(404).json({ error: "Subject type not found." });
    }

    // Check for conflicting session in the subject type
    const subjectTypeConflictingSession = subjectTypeInstance.avaibility.find(
      (session) => {
        return (
          session.date === date &&
          session.day === day &&
          ((session.startTime >= startTime && session.startTime < endTime) ||
            (session.endTime > startTime && session.endTime <= endTime) ||
            (session.startTime <= startTime && session.endTime >= endTime))
        );
      }
    );
    if (subjectTypeConflictingSession) {
      return res.status(400).json({
        error: "Conflicting session already exists in the subject type.",
      });
    }

    // Create a new session
    const newSession = new Session({
      sessionName,
      date,
      day,
      startTime,
      endTime,
      timetable,
      classroom: classroom._id,
      prof: professor._id,
      class: classInstance._id,
      subjectType: subjectTypeInstance._id,
    });
    await newSession.save();

    // Push the session ID into the classroom's sessions array
    classroom.avaibility.push(newSession._id);
    await classroom.save();

    // Push the session ID into the professor's sessions array
    professor.avaibility.push(newSession._id);
    await professor.save();

    // Push the session ID into the class's sessions array
    classInstance.avaibility.push(newSession._id);
    await classInstance.save();

    // Push the session ID into the subject type's sessions array
    subjectTypeInstance.avaibility.push(newSession._id);
    await subjectTypeInstance.save();

    return res
      .status(200)
      .json({ message: "Session created successfully.", session: newSession });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Failed to generate timetable manually." });
  }
};

const updateSession = async (req, res) => {
  const {
    sessionId,
    sessionName,
    date,
    day,
    startTime,
    endTime,
    timetable,
    salle,
    profe,
    classe,
    typeSubject,
  } = req.body;

  try {
    // Find the session by ID
    const session = await Session.findById(sessionId).populate(
      "classroom prof class subjectType"
    );

    if (!session) {
      return res.status(404).json({ error: "Session not found." });
    }

    if (salle) {
      // Check for conflicting session in the classroom
      if (session.classroom._id !== salle) {
        const classroom = await Classroom.findById(salle).populate(
          "avaibility"
        );
        const classroomConflictingSession = classroom.avaibility.find(
          (session) => {
            return (
              session.date === date &&
              session.day === day &&
              ((session.startTime >= startTime &&
                session.startTime < endTime) ||
                (session.endTime > startTime && session.endTime <= endTime) ||
                (session.startTime <= startTime && session.endTime >= endTime))
            );
          }
        );
        if (classroomConflictingSession) {
          return res.status(400).json({
            error: "Conflicting session already exists in the classroom.",
          });
        }
      }
    }
    if (profe) {
      // Check for conflicting session in the professor's schedule
      if (session.prof._id !== profe) {
        const professor = await User.findById(profe).populate("avaibility");
        const professorConflictingSession = professor.avaibility.find(
          (session) => {
            return (
              session.date === date &&
              session.day === day &&
              ((session.startTime >= startTime &&
                session.startTime < endTime) ||
                (session.endTime > startTime && session.endTime <= endTime) ||
                (session.startTime <= startTime && session.endTime >= endTime))
            );
          }
        );
        if (professorConflictingSession) {
          return res.status(400).json({
            error:
              "Conflicting session already exists in the professor's schedule.",
          });
        }
      }
    }

    if (classe) {
      // Check for conflicting session in the class schedule
      if (session.class._id !== classe) {
        const classInstance = await Classes.findById(classe).populate(
          "avaibility"
        );
        const classConflictingSession = classInstance.avaibility.find(
          (session) => {
            return (
              session.date === date &&
              session.day === day &&
              ((session.startTime >= startTime &&
                session.startTime < endTime) ||
                (session.endTime > startTime && session.endTime <= endTime) ||
                (session.startTime <= startTime && session.endTime >= endTime))
            );
          }
        );
        if (classConflictingSession) {
          return res.status(400).json({
            error: "Conflicting session already exists in the class schedule.",
          });
        }
      }
    }
    /*
    if (typeSubject) {
      // Check for conflicting session in the subject type
      if (session.subjectType !== typeSubject) {
        const subjectTypeInstance = await subjectType
          .findById(typeSubject)
          .populate("avaibility");
        const subjectTypeConflictingSession =
          subjectTypeInstance.avaibility.find((session) => {
            return (
              session.date === date &&
              session.day === day &&
              ((session.startTime >= startTime &&
                session.startTime < endTime) ||
                (session.endTime > startTime && session.endTime <= endTime) ||
                (session.startTime <= startTime && session.endTime >= endTime))
            );
          });
        if (subjectTypeConflictingSession) {
          return res.status(400).json({
            error: "Conflicting session already exists in the subject type.",
          });
        }
      }
    }
    */
    if (typeSubject) {
      const typeMatiere = subjectType.findById(typeSubject);
      if (!typeMatiere) {
        return res.status(404).json({ error: "Subject type not found." });
      }
    }
    // Update session fields
    session.sessionName = sessionName;
    session.date = date;
    session.day = day;
    session.startTime = startTime;
    session.endTime = endTime;
    session.timetable = timetable;
    session.classroom = salle;
    session.prof = profe;
    session.class = classe;
    session.subjectType = typeSubject;

    // Save the updated session
    await session.save();

    return res
      .status(200)
      .json({ message: "Session updated successfully.", session });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Failed to update session." });
  }
};

const deleteSession = async (req, res) => {
  const { sessionId } = req.body;

  const session = await Session.findById(sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  try {
    // Remove session from related entities
    await Promise.all([
      Classroom.updateOne(
        { _id: session.classroom },
        { $pull: { avaibility: session._id } }
      ),
      User.updateOne(
        { _id: session.prof },
        { $pull: { avaibility: session._id } }
      ),
      Classes.updateOne(
        { _id: session.classe },
        { $pull: { avaibility: session._id } }
      ),
      subjectType.updateOne(
        { _id: session.subjectType },
        { $pull: { avaibility: session._id } }
      ),
    ]);

    // Remove the session document
    await session.deleteOne();

    return res.status(200).json({ message: "Session deleted successfully." });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = { generateTimeTableManually, updateSession, deleteSession };
