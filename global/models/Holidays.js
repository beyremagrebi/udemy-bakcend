const mongoose = require("mongoose");

const holidaySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

const Holiday = mongoose.model("Holiday", holidaySchema, "holidays");

const defaultHolidays = [
  { name: "New Year", date: new Date("2025-01-01"), description: "New Year's Day" },
  { name: "Independence Day", date: new Date("2025-07-04"), description: "National holiday in the USA" },
  { name: "Christmas", date: new Date("2025-12-25"), description: "Christmas Day" },
];

async function populateDefaultHolidays() {
  try {
    const count = await Holiday.countDocuments();
    if (count === 0) {
      await Holiday.insertMany(defaultHolidays);
    } 
  } catch (err) {
    console.error("Error populating default holidays:", err);
  }
}

module.exports = {
  Holiday,
  populateDefaultHolidays,
};
