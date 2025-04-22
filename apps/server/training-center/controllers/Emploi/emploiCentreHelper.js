const DayEnum = require("../../../enums/DayEnum");
const EmploiCentre = require("../../models/Emploi/Emploi");
const TimeTableCentre = require("../../models/Emploi/TimetableEmploi");

class EmploiCentreHelper {
  constructor(config = {}) {
    this.validColors = config.validColors || ["success", "info", "warning", "danger"];
    this.validDays = config.validDays || Object.values(DayEnum);
  }

  calculateDuration(startTime, endTime) {
    function toMinutes(timeStr) {
        const [hours, minutes] = timeStr.split(":").map(Number);
        return hours * 60 + minutes;
    }

    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);
    
    if (isNaN(startMin) || isNaN(endMin)) {
        throw new Error("Invalid time format. Please use HH:mm.");
    }

    return endMin - startMin;
}


  validateColor(color) {
    if (!this.validColors.includes(color)) {
      throw new Error(`Invalid color: ${color}. Allowed values are: ${this.validColors.join(", ")}`);
    }
  }

  formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      throw new Error(`Invalid time format: ${time}. Please use HH:mm.`);
    }
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  }
  async checkClasseHasTimeTable(classe) {
    let timeTableCentre = await TimeTableCentre.findOne({ classe: classe._id })
      .populate({
        path: "classe",
        model: "ClasseCenter", 
      })
      .populate({
        path: "sessions",
        populate: [
          { path: "instructor" },
          { path: "subject" },
        ],
      });
  
    if (!timeTableCentre) {
      // Create a new timetable if it doesn't exist
      timeTableCentre = await TimeTableCentre.create({ classe: classe._id });
    }
  
    // Return populated timetable
    return timeTableCentre;
  }
  async getEmploiCenterByInstructor(instructorId) {
    try {
      const emploiCentre = await EmploiCentre.find({ instructor: instructorId }).populate("subject");
      return emploiCentre;
    } catch (error) {
      throw new Error(error?.message || "Internal Server Error");
    }
  }
  async checkSessionAvailable(session) {
    try {
        const existingSessions = await EmploiCentre.find({ date: session.date })
            .populate("instructor class");

        console.log("session.date:", session.date);
        const sessionDateStr = session.date.toISOString().split('T')[0];

        console.log("sessionDateStr:", sessionDateStr);

        const isTimeOverlapping = (start1, end1, start2, end2) => {
            return (start1 < end2 && start2 < end1); 
        };

        // Check if instructor is teaching another class at the same time
        const instructorIsBusy = existingSessions.some(s => {
            const existingDateStr = s.date.toISOString().split('T')[0];

            return s.instructor?._id.toString() === session.instructor?._id.toString() &&
                existingDateStr === sessionDateStr &&
                isTimeOverlapping(s.startTime, s.endTime, session.startTime, session.endTime);
        });

        if (instructorIsBusy) {
            throw new Error("The chosen instructor is not available at this time.");
        }

        // Check if the same class already has another session at the same time
        const classHasSchedule = existingSessions.some(s => {
            const existingDateStr = s.date.toISOString().split('T')[0];

            return s.class?._id.toString() === session.class?._id.toString() &&
                existingDateStr === sessionDateStr &&
                isTimeOverlapping(s.startTime, s.endTime, session.startTime, session.endTime);
        });

        if (classHasSchedule) {
            throw new Error("This class already has a session scheduled at this time.");
        }

        return true;
    } catch (error) {
        throw new Error(error?.message || "Internal Server Error");
    }
}
}

module.exports = EmploiCentreHelper;