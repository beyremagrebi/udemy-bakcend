const DayEnum = require("../../../enums/DayEnum");

class EmploiExamHelper {
  constructor(config = {}) {
    this.validColors = config.validColors || ["success", "info", "warning", "danger"];
    this.validDays = config.validDays || Object.values(DayEnum);
  }

  calculateDuration(startTime, endTime) {
    const start = new Date(`1970-01-01T${startTime}Z`);
    const end = new Date(`1970-01-01T${endTime}Z`);
    if (isNaN(start) || isNaN(end)) {
      throw new Error("Invalid time format. Please use HH:mm format.");
    }
    return (end - start) / (1000 * 60); // duration in minutes
  }

  validateDay(day) {
    if (!this.validDays.includes(day)) {
      throw new Error(`Invalid day: ${day}. Allowed values are: ${this.validDays.join(", ")}`);
    }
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
}

module.exports = EmploiExamHelper;
