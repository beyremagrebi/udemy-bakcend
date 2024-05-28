const { default: mongoose } = require("mongoose");
const Financier = require("../models/Financier");

exports.createFinancier = async (req, res) => {
  try {
    const data = req.body;

    data.creerPar = req.user;
    if (!data.type) {
      return res.status(400).send({ message: "Type is required" });
    }
    if (!data.titre) {
      return res.status(400).send({ message: "Titre is required" });
    }
    if (!data.valeur) {
      return res.status(400).send({ message: "Valeur is required" });
    }
    if(!data.date){
      return res.status(400).send({ message: "Date is required" });
    }

    const financier = new Financier(data);

    const newFinancier = await financier.save();
    if (!newFinancier) {
      return res.status(400).send({ message: "Financier not added" });
    }
    res.status(200).send(newFinancier);
  } catch (err) {
    res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.getFinanciers = async (req, res) => {

  try {
    const financiers = await Financier.find();
    if (!financiers) {
      return res.status(400).send({ message: "Financiers not found" });
    }
    res.status(200).send(financiers);
  } catch (err) {
    res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.getFinancier = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({ message: "Invalid Id" });
    }
    const financier = await Financier.findById(req.params.id);
    if (!financier) {
      return res.status(400).send({ message: "Financier not found" });
    }
    res.status(200).send(financier);
  } catch (err) {
    res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.updateFinancier = async (req, res) => {
  try {
    const newData = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({ message: "Invalid Id" });
    }

    // // If type is "Fixed" and date is defined, remove the date property
    // if (newData.type === "Fixed") {
    //   newData.date = null; // Set date to null to ensure proper deletion
    // }

    // // If type is "Fixed" and date is null, remove the date property from the newData object
    // if (newData.type === "Fixed" && newData.date === null) {
    //   delete newData.date;
    //   newData.$unset = { date: "" }; 
    // }

    const updatedFinancier = await Financier.findByIdAndUpdate(
      req.params.id,
      newData,
      { new: true }
    );
    if (!updatedFinancier) {
      return res.status(400).send({ message: "Financier not updated" });
    }

    res.status(200).send(updatedFinancier);
  } catch (err) {
    res.status(500).send({ message: "Internal Server Error" });
  }
};

exports.deleteFinancier = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({ message: "Invalid Id" });
    }
    const deletedFinancier = await Financier.findByIdAndDelete(req.params.id);
    if (!deletedFinancier) {
      return res.status(400).send({ message: "Financier not deleted" });
    }
    res.status(200).send(deletedFinancier);
  } catch (err) {
    res.status(500).send({ message: "Internal Server Error" });
  }
};
