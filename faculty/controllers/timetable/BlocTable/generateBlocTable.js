const Bloc = require('../../../../faculty/models/Bloc');
const Salle = require('../../../../faculty/models/Salle.js');
const Session = require('../../../../faculty/models/timetable/Session.js');

exports.generateTimetable = async (req, res) => {
  try {
    const { facility } = req.body;
    console.log("facility", facility);

 
    const sessions = await Session.find()
      .populate({
        path: 'room', 
        populate: { 
          path: 'bloc' 
        }
      })
      .populate('subject') 
      .populate('instructor') 
      .populate('class'); 

    const timetable = {};

    for (const session of sessions) {
      const salle = session.room;
      const bloc = salle.bloc;


      if (!bloc) continue;

      const blocId = bloc._id.toString();
      const salleId = salle._id.toString();
      const sessionId = session._id.toString();
      const subjectId = session.subject ? session.subject._id.toString() : null; 
      const instructorId = session.instructor ? session.instructor._id.toString() : null; 
      const classId = session.class ? session.class._id.toString() : null; 

    
      if (!timetable[blocId]) {
        timetable[blocId] = {
          blocName: bloc.name,
          blocId, 
          salles: {}
        };
      }

      if (!timetable[blocId].salles[salleId]) {
        timetable[blocId].salles[salleId] = {
          salleName: salle.name,
          salleId, // Include salle ID
          sessions: []
        };
      }

     
      timetable[blocId].salles[salleId].sessions.push({
        sessionId,
        sessionName: session.name || 'Unknown Session', 
        className: session.class ? session.class.name : 'Unknown Class',
        classId, // Include class ID
        instructorName: session.instructor ? `${session.instructor.firstName} ${session.instructor.lastName}` : 'Unknown Instructor',
        instructorId, // Include instructor ID
        subjectName: session.subject ? session.subject.name : 'Unknown Subject',
        subjectId, // Include subject ID
        startTime: session.startTime,
        endTime: session.endTime,
        day: session.day
      });
    }


    const finalTimetable = Object.values(timetable).map(bloc => ({
      blocName: bloc.blocName,
      blocId: bloc.blocId, 
      salles: Object.values(bloc.salles)
    }));

    console.log(finalTimetable);
    

    return res.status(200).json(finalTimetable);

  } catch (error) {
    console.error("Error generating timetable:", error);
    return res.status(500).json({
      message: "Error generating timetable",
      error: error.message
    });
  }
};


exports.generateTablefromBloc = async (req, res) => {
  try {
    const { facility} = req.body;
    const { blocId } = req.params ;  // Include blocId in the request body
    console.log("facility", facility);
    console.log("blocId", blocId); // Log the requested Bloc ID

    // Fetch sessions and populate necessary fields
    const sessions = await Session.find()
      .populate({
        path: 'room', 
        populate: {
          path: 'bloc' 
        }
      })
      .populate('subject') 
      .populate('instructor') 
      .populate('class');

    const timetable = {};

    for (const session of sessions) {
      const salle = session.room;
      const bloc = salle.bloc;

      // Ensure we have a bloc to work with
      if (!bloc) continue;

      const currentBlocId = bloc._id.toString();

      // If blocId is provided, filter sessions by the requested bloc
      if (blocId && currentBlocId !== blocId) continue; 

      const salleId = salle._id.toString();
      const sessionId = session._id.toString();
      const subjectId = session.subject ? session.subject._id.toString() : null; 
      const instructorId = session.instructor ? session.instructor._id.toString() : null; 
      const classId = session.class ? session.class._id.toString() : null; 

      if (!timetable[currentBlocId]) {
        timetable[currentBlocId] = {
          blocName: bloc.name,
          blocId: currentBlocId, 
          salles: {}
        };
      }

      if (!timetable[currentBlocId].salles[salleId]) {
        timetable[currentBlocId].salles[salleId] = {
          salleName: salle.name,
          salleId, // Include salle ID
          sessions: []
        };
      }

      // Add session details to the appropriate salle in the bloc
      timetable[currentBlocId].salles[salleId].sessions.push({
        sessionId,
        sessionName: session.name || 'Unknown Session', 
        className: session.class ? session.class.name : 'Unknown Class',
        classId, // Include class ID
        instructorName: session.instructor ? `${session.instructor.firstName} ${session.instructor.lastName}` : 'Unknown Instructor',
        instructorId, // Include instructor ID
        subjectName: session.subject ? session.subject.name : 'Unknown Subject',
        subjectId, // Include subject ID
        startTime: session.startTime,
        endTime: session.endTime,
        day: session.day
      });
    }

    const finalTimetable = Object.values(timetable).map(bloc => ({
      blocName: bloc.blocName,
      blocId: bloc.blocId, 
      salles: Object.values(bloc.salles)
    }));

    console.log(finalTimetable);
    
    return res.status(200).json(finalTimetable);

  } catch (error) {
    console.error("Error generating timetable:", error);
    return res.status(500).json({
      message: "Error generating timetable",
      error: error.message
    });
  }
};
    exports.generateSeassionFromSalleAndblocs = async (req, res) => {
        try {
          const { facility } = req.body;
          const { blocId, salleId } = req.params;  // Include blocId and salleId in the request parameters
          console.log("facility", facility);
          console.log("blocId", blocId); // Log the requested Bloc ID
          console.log("salleId", salleId); // Log the requested Salle ID
      
          // Fetch sessions and populate necessary fields
          const sessions = await Session.find()
            .populate({
              path: 'room', 
              populate: {
                path: 'bloc' 
              }
            })
            .populate('subject') 
            .populate('instructor') 
            .populate('class');
      
          const filteredSessions = [];
      
          for (const session of sessions) {
            const salle = session.room;
            const bloc = salle.bloc;
      
            // Ensure we have a bloc and salle to work with
            if (!bloc || !salle) continue;
      
            const currentBlocId = bloc._id.toString();
            const currentSalleId = salle._id.toString();
      
            // If blocId and salleId are provided, filter sessions by both
            if (blocId && currentBlocId !== blocId) continue; 
            if (salleId && currentSalleId !== salleId) continue; 
      
            const sessionId = session._id.toString();
            const subjectId = session.subject ? session.subject._id.toString() : null; 
            const instructorId = session.instructor ? session.instructor._id.toString() : null; 
            const classId = session.class ? session.class._id.toString() : null; 
      
            // Add session details to the filtered sessions array
            filteredSessions.push({
              sessionId,
              sessionName: session.name || 'Unknown Session', 
              className: session.class ? session.class.name : 'Unknown Class',
              classId, // Include class ID
              instructorName: session.instructor ? `${session.instructor.firstName} ${session.instructor.lastName}` : 'Unknown Instructor',
              instructorId, // Include instructor ID
              subjectName: session.subject ? session.subject.name : 'Unknown Subject',
              subjectId, // Include subject ID
              startTime: session.startTime,
              endTime: session.endTime,
              day: session.day
            });
          }
      
          // Return only the filtered sessions
          console.log(filteredSessions);
          
          return res.status(200).json(filteredSessions);
      
        } catch (error) {
          console.error("Error generating timetable:", error);
          return res.status(500).json({
            message: "Error generating timetable",
            error: error.message
          });
        }
      };
      