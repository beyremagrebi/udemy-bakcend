


const mongoose = require ("mongoose") ; 
const Expense = require ("../../models/expense")

const ChargeConfigHelper = require ("../ChargeConfig/helper/chargeConfigHelper")

// exports.createExpense = async (req, res) => {
//   try {
//     const data = req.body;

//     if (!data.chargeType) {
//       return res.status(400).send({ message: "Charge Type is required." });
//     }
//     if (!data.type) {
//       return res.status(400).send({ message: "Type is required." });
//     }
//     if (!data.title) {
//       return res.status(400).send({ message: "Title is required." });
//     }
//     if (!data.dates) {
//       return res.status(400).send({ message: "Dates are required." });
//     } else if (typeof data.dates === "string") {
//       data.dates = data.dates.split(",")
//     }

//     if (data.amount < 0) {
//       return res.status(400).send({ message: "The amount cannot be negative. Please enter a valid amount." });
//     }


//     const expense = new Expense(data);
//     const newExpense = await expense.save();

//     res.status(200).send(newExpense);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Failed to create expense", error: error.message });
//   }
// };

exports.createExpense = async (req, res) => {
  try {
    const data = req.body;

    const validator = new ChargeConfigHelper(data, res);

    const validationError = validator.validate();
    if (validationError) {
      return validationError;
    }

    if (typeof data.dates === "string") {
      data.dates = data.dates.split(",")
    }

    const expense = new Expense(data);
    const newExpense = await expense.save();

    res.status(200).send(newExpense);

  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.getAllExpenses = async (req, res) => {

    
    try {
        const { FacilityId } = req.params;
  
        if (!FacilityId || !mongoose.Types.ObjectId.isValid(FacilityId)) {
          return res.status(400).send({ message: "Invalid FacilityId" });
        }
    
      const expenses = await Expense.find({ FacilityId : FacilityId});
  
      if (!expenses || expenses.length === 0) {
        return res.status(404).send({ message: "No expenses found for this facility" });
      }
  
      res.status(200).send(expenses);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to retrieve expenses", error: error.message });
    }
  };
  

exports.updateExpense = async (req, res) => {
  const { id } = req.params;
  const data = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid Expense ID" });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(id, data, { new: true });

    if (!updatedExpense) {
      return res.status(404).send({ message: "Expense not found" });
    }

    res.status(200).send(updatedExpense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update expense", error: error.message });
  }
};
exports.getExpenseById = async (req, res) => {
  const { id } = req.params;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid Expense ID" });
    }


    const expense = await Expense.findById(id);

    res.status(200).send(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve expense", error: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid Expense ID" });
    }

    const deletedExpense = await Expense.findByIdAndDelete(id);

    if (!deletedExpense) {
      return res.status(404).send({ message: "Expense not found" });
    }

    res.status(200).send({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete expense", error: error.message });
  }
};


  exports.UpdateStatut = async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
  
      if (!["Neutral", "In Progress", "Rejected"].includes(status)) {
        return res.status(400).send({ message: "Invalid status value. Must be 'Neutral', 'In Progress', or 'Rejected'." });
      }
  
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send({ message: "Invalid Expense ID." });
      }
  
      const updatedExpense = await Expense.findByIdAndUpdate(
        id,
        { status },
        { new: true }            
      );
  
      if (!updatedExpense) {
        return res.status(404).send({ message: "Expense not found." });
      }
  
      res.status(200).send(updatedExpense);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update expense status", error: error.message });
    }
  };
  