const DayEnum = require("../../../enums/DayEnum");
const EmploiExam = require("../../models/emploiExam/EmploiExam");
const TimeTableExam = require("../../models/emploiExam/TimeTableExam");
const LevelAndFiliere = require("../../models/Niveau");

/**
 * A helper class for managing exam schedules, validating colors, days, and calculating time durations.
 * 
 * @class EmploiExamHelper
 * @author med-aziz-guennichi
 */
class EmploiExamHelper {
  /**
   * Constructs an EmploiExamHelper instance.
   * 
   * @param {Object} [config={}] - Configuration object for valid colors and days.
   * @param {string[]} [config.validColors=["success", "info", "warning", "danger"]] - List of valid color strings.
   * @param {string[]} [config.validDays=Object.values(DayEnum)] - List of valid days based on DayEnum.
   */
  constructor(config = {}) {
    this.validColors = config.validColors || ["success", "info", "warning", "danger"];
    this.validDays = config.validDays || Object.values(DayEnum);
  }

  /**
   * Calculates the duration in minutes between two time strings.
   * 
   * @param {string} startTime - The start time in HH:mm format.
   * @param {string} endTime - The end time in HH:mm format.
   * @returns {number} The duration in minutes.
   * @throws {Error} If the time format is invalid.
   */
  calculateDuration(startTime, endTime) {
    const start = new Date(`1970-01-01T${startTime}Z`);
    const end = new Date(`1970-01-01T${endTime}Z`);
    if (isNaN(start) || isNaN(end)) {
      throw new Error("Invalid time format. Please use HH:mm format.");
    }
    return (end - start) / (1000 * 60); // duration in minutes
  }

  /**
   * Validates whether a given day is within the allowed days.
   * 
   * @param {string} day - The day to validate.
   * @throws {Error} If the day is not valid.
   */
  validateDay(day) {
    if (!this.validDays.includes(day)) {
      throw new Error(`Invalid day: ${day}. Allowed values are: ${this.validDays.join(", ")}`);
    }
  }

  /**
   * Validates whether a given color is within the allowed colors.
   * 
   * @param {string} color - The color to validate.
   * @throws {Error} If the color is not valid.
   */
  validateColor(color) {
    if (!this.validColors.includes(color)) {
      throw new Error(`Invalid color: ${color}. Allowed values are: ${this.validColors.join(", ")}`);
    }
  }

  /**
   * Formats a time string into HH:mm format, ensuring it is valid.
   * 
   * @param {string} time - The time to format.
   * @returns {string} The formatted time in HH:mm format.
   * @throws {Error} If the time format is invalid.
   */
  formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      throw new Error(`Invalid time format: ${time}. Please use HH:mm.`);
    }
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  }

  async checkLevelHasTimeTable(level) {
    let timeTableExam;
    timeTableExam = await TimeTableExam.findOne({ level: level._id });
    if (!timeTableExam) {
      timeTableExam = await TimeTableExam.create({ level: level._id });
    }
    return (await timeTableExam.populate("level")).populate({
      path: "sessions",
      populate: [
        { path: "instructor" },
        { path: "subject" },
        { path: "bloc" },
        { path: "room" }
      ]
    });
  }

  #checkRoomIsBusy(sessions, session) {
    const roomIsBusy = sessions?.some(
      s => s?.room?._id.toString() === session?.room?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime,
    )
    return roomIsBusy;
  }

  #checkInstructorIsBusy(sessions, session) {
    const instructorIsBusy = sessions?.some(
      s => s?.instructor?._id.toString() === session?.instructor?._id.toString() &&
        s?.day === session?.day &&
        s?.startTime === session?.startTime &&
        s?.endTime === session?.endTime,
    )
    return instructorIsBusy;
  }
  async getEmploiExamByInstructor(instructorId) {
    try {
      const emploiExams = await EmploiExam.find({ instructor: instructorId }).populate("room subject");
      return emploiExams;
    } catch (error) {
      throw new Error(error?.message || "Internal Server Error");
    }
  }
  async checkSessionAvailble(session) {
    try {
      const sessions = await EmploiExam.find(
        { _id: { $ne: session?._id } },
      ).populate("room instructor")
      const roomIsBusy = this.#checkRoomIsBusy(sessions, session);
      if (roomIsBusy) {
        throw new Error("The chosen room is not available at this time");
      }

      const instructorIsBusy = this.#checkInstructorIsBusy(sessions, session);
      if (instructorIsBusy) {
        throw new Error("The chosen instructor is not available at this time");
      }
      return true
    } catch (error) {
      throw new Error(error?.message || "Internal Server Error");
    }
  }
}

module.exports = EmploiExamHelper;
