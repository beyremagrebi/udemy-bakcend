const DayEnum = require("../../../enums/DayEnum");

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
}

module.exports = EmploiExamHelper;
