const rm = new (require("../../utils/RouteManager"))()

const { createSalary, getAllSalary, deleteSalary, getSalaryById, updateSalary, updateStatus, getUsers } = require ("../controllers/ChargeConfig/SalaryController")


rm.get("/get-all-salary/:FacilityId",getAllSalary)
rm.post("/create-salary",createSalary)
rm.put("/update-salary/:id",updateSalary)
rm.delete("/delete-salary/:id",deleteSalary)
rm.get("/get-salary-by-id/:id",getSalaryById)
rm.put("/update-salary-statut/:id",updateStatus)
rm.get("/get-users-by-role/:FacilityId",getUsers)
 

module.exports = rm ;