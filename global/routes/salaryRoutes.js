const rm = new (require("../../utils/RouteManager"))()

const { createSalary, getAllSalary, deleteSalary, getSalaryById, updateSalary, updateStatus } = require ("../controllers/ChargeConfig/SalaryController")


rm.get("/get-all-salary/:FacilityId",getAllSalary)
rm.get("/create-salary",createSalary)
rm.get("/update-salary/:id",updateSalary)
rm.get("/delete-salary/:id",deleteSalary)
rm.get("/get-salary-byid/:id",getSalaryById)
rm.get("/update-status/:id",updateStatus)
 

module.exports = rm ;