const rm = new (require("../../utils/RouteManager"))()

const { createSalary, getAllSalary, deleteSalary, getSalaryById, updateSalary, updateStatus } = require ("../controllers/ChargeConfig/SalaryController")


rm.get("/get-all-salary/:FacilityId",getAllSalary)
rm.post("/create-salary",createSalary)
rm.put("/update-salary/:id",updateSalary)
rm.delete("/delete-salary/:id",deleteSalary)
rm.get("/get-salary-byid/:id",getSalaryById)
rm.put("/update-status/:id",updateStatus)
 

module.exports = rm ;