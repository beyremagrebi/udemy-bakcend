const {Holiday} = require('../models/Holidays');

const moment = require('moment');
exports.getAllHolidays = async (req,res)=>{
  try{
    let holidays = await Holiday.find({});



    return res.status(200).send(holidays);
  }
  catch(err){
    return res.status(500).send("internal Server Error");
  }
}


exports.getHolidaysById = async (req,res)=>{
  try{
    let holiday = await Holiday.findById(req.params.holidayId);

    return res.status(200).send(holiday);
  }
  catch(err){
    return res.status(500).send("internal Server Error");
  }
}

exports.updateHoliday = async (req, res) => {
  try {
    const { holidayId } = req.params;
    const updateData = req.body;
    console.log(updateData.date)
    if (updateData.date) {
      updateData.date = moment.utc(updateData.date).startOf('day').toDate();
    }
    let holiday = await Holiday.findById(holidayId);
    if (!holiday) {
      return res.status(404).send({ message: "Holiday not found" });
    }
    console.log(updateData.date)
holiday = await Holiday.findByIdAndUpdate(holidayId, updateData, { new: true });

    return res.status(200).send(holiday);
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
};


exports.createHoliday = async (req, res) => {
  try {
    const newHolidayData = req.body;

    if (newHolidayData.date) {
      newHolidayData.date = moment.utc(newHolidayData.date).startOf('day').toDate();
    }

    const newHoliday = new Holiday(newHolidayData);
    await newHoliday.save();

    return res.status(201).send({ message: "Holiday created successfully", data: newHoliday });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
};


exports.deleteHolidayById = async (req, res) => {
  try {
    const { holidayId } = req.params;

    const holiday = await Holiday.findById(holidayId);
    if (!holiday) {
      return res.status(404).send({ message: "Holiday not found" });
    }

    await Holiday.findByIdAndDelete(holidayId);

    return res.status(200).send({ message: "Holiday deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal Server Error");
  }
};

