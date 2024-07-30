const rm = new (require("../../utils/RouteManager"))()

const {
  getAllExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
  UpdateStatut,
} = require("../controllers/ChargeConfig/expenseController")

rm.get("/get-All-expenses/:FacilityId", getAllExpenses)
rm.post("/Create-expenses", createExpense)
rm.put("/update-expense/:id", updateExpense)
rm.delete("/delete-expense/:id", deleteExpense)
rm.put("/update-statut/:id", UpdateStatut)

module.exports = rm