const rm = new (require("../../utils/RouteManager"))()

const {getAllHolidays,getHolidaysById,updateHoliday,createHoliday,deleteHolidayById} = require('../controllers/holidaysController');

rm.get("/get-all-holidays", getAllHolidays);
rm.get("/get-holiday/:holidayId", getHolidaysById);

rm.put("/update-holiday/:holidayId", updateHoliday);
rm.post("/create-holiday", createHoliday);

rm.delete('/delete-holiday/:holidayId',deleteHolidayById);


module.exports = rm
