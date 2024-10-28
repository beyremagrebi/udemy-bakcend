const Bloc = require('../../../../faculty/models/Bloc');
const Salle = require('../../../../faculty/models/Salle.js');
const Session = require('../../../../faculty/models/timetable/Session.js');
const moment = require('moment'); 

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


// exports.generateTablefromBloc = async (req, res) => {
//   try {
//     const { facility} = req.body;
//     const { blocId } = req.params ; 
//     console.log("facility", facility);
//     console.log("blocId", blocId); 


//     const sessions = await Session.find()
//       .populate({
//         path: 'room', 
//         populate: {
//           path: 'bloc' 
//         }
//       })
//       .populate('subject') 
//       .populate('instructor') 
//       .populate('class');

//     const timetable = {};

//     for (const session of sessions) {
//       const salle = session.room;
//       const bloc = salle.bloc;

      
//       if (!bloc) continue;

//       const currentBlocId = bloc._id.toString();

      
//       if (blocId && currentBlocId !== blocId) continue; 

//       const salleId = salle._id.toString();
//       const sessionId = session._id.toString();
//       const subjectId = session.subject ? session.subject._id.toString() : null; 
//       const instructorId = session.instructor ? session.instructor._id.toString() : null; 
//       const classId = session.class ? session.class._id.toString() : null; 

//       if (!timetable[currentBlocId]) {
//         timetable[currentBlocId] = {
//           blocName: bloc.name,
//           blocId: currentBlocId, 
//           salles: {}
//         };
//       }

//       if (!timetable[currentBlocId].salles[salleId]) {
//         timetable[currentBlocId].salles[salleId] = {
//           salleName: salle.name,
//           salleId, // Include salle ID
//           sessions: []
//         };
//       }

      
//       timetable[currentBlocId].salles[salleId].sessions.push({
//         sessionId,
//         sessionName: session.name || 'Unknown Session', 
//         className: session.class ? session.class.name : 'Unknown Class',
//         classId, 
//         instructorName: session.instructor ? `${session.instructor.firstName} ${session.instructor.lastName}` : 'Unknown Instructor',
//         instructorId, 
//         subjectName: session.subject ? session.subject.name : 'Unknown Subject',
//         subjectId,
//         startTime: session.startTime,
//         endTime: session.endTime,
//         day: session.day
//       });
//     }

//     const finalTimetable = Object.values(timetable).map(bloc => ({
//       blocName: bloc.blocName,
//       blocId: bloc.blocId, 
//       salles: Object.values(bloc.salles)
//     }));

//     console.log(finalTimetable);
    
//     return res.status(200).json(finalTimetable);

//   } catch (error) {
//     console.error("Error generating timetable:", error);
//     return res.status(500).json({
//       message: "Error generating timetable",
//       error: error.message
//     });
//   }
// };
    exports.generateSeassionFromSalleAndblocs = async (req, res) => {
        try {
          const { facility } = req.body;
          const { blocId, salleId } = req.params;  
          console.log("facility", facility);
          console.log("blocId", blocId); 
          console.log("salleId", salleId); 
      
          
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
      
            
            if (!bloc || !salle) continue;
      
            const currentBlocId = bloc._id.toString();
            const currentSalleId = salle._id.toString();
            
            
            if (blocId && currentBlocId !== blocId) continue; 
            if (salleId && currentSalleId !== salleId) continue; 
      
            const sessionId = session._id.toString();
            const subjectId = session.subject ? session.subject._id.toString() : null; 
            const instructorId = session.instructor ? session.instructor._id.toString() : null; 
            const classId = session.class ? session.class._id.toString() : null; 
      
            
            filteredSessions.push({
              sessionId,
              sessionName: session.name || 'Unknown Session', 
              className: session.class ? session.class.name : 'Unknown Class',
              classId, 
              instructorName: session.instructor ? `${session.instructor.firstName} ${session.instructor.lastName}` : 'Unknown Instructor',
              instructorId, 
              subjectName: session.subject ? session.subject.name : 'Unknown Subject',
              subjectId, 
              startTime: session.startTime,
              endTime: session.endTime,
              day: session.day
            });
          }
      
          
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
      

      exports.generateTablefromBloc = async (req, res) => {
        try {
          const { date, startTimeRange, endTimeRange } = req.query;
          const { blocId } = req.params;
          console.log(date, startTimeRange, endTimeRange)
     
          const inputDate = moment(date, 'DD/MM/YYYY');
          const dayOfWeek = inputDate.format('dddd'); 
      
          const [startTimeFilter, endTimeFilter] = [
            moment(startTimeRange, 'HH:mm'),
            moment(endTimeRange, 'HH:mm')
          ];
      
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
      
            const currentBlocId = bloc._id.toString();
      
            if (blocId && currentBlocId !== blocId) continue; // Filter by blocId
      
            const sessionDay = session.day;
            const sessionStartTime = moment(session.startTime, 'HH:mm');
            const sessionEndTime = moment(session.endTime, 'HH:mm');
      
            // Filter sessions by day and time range
            if (sessionDay !== dayOfWeek) continue;
            if (
              sessionEndTime.isBefore(startTimeFilter) ||
              sessionStartTime.isAfter(endTimeFilter)
            ) continue;
      
            const salleId = salle._id.toString();
            const sessionId = session._id.toString();
            const subjectId = session.subject ? session.subject._id.toString() : null;
            const instructorId = session.instructor
              ? session.instructor._id.toString()
              : null;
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
                salleId,
                sessions: []
              };
            }
      
            timetable[currentBlocId].salles[salleId].sessions.push({
              sessionId,
              className: session.class ? session.class.name : 'Unknown Class',
              classId,
              instructorName: session.instructor
                ? `${session.instructor.firstName} ${session.instructor.lastName}`
                : 'Unknown Instructor',
              instructorId,
              subjectName: session.subject ? session.subject.name : 'Unknown Subject',
              subjectId,
              startTime: session.startTime,
              endTime: session.endTime,
              day: session.day
            });
          }
      
          const finalTimetable = Object.values(timetable).map((bloc) => ({
            blocName: bloc.blocName,
            blocId: bloc.blocId,
            salles: Object.values(bloc.salles)
          }));
      
          console.log(finalTimetable);
      
          return res.status(200).json(finalTimetable);
        } catch (error) {
          console.error('Error generating timetable:', error);
          return res.status(500).json({
            message: 'Error generating timetable',
            error: error.message
          });
        }
      };