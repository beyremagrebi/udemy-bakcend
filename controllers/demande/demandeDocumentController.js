const DemandeDocument = require("../../models/DemandeDocument");
const { startOfDay, subMonths } = require("date-fns");
const { default: mongoose } = require("mongoose");
const cron = require("node-cron");

// Schedule the task to run every day at midnight
cron.schedule("0 0 * * *", async () => {
  // Calculate the date 3 months ago
  const threeMonthsAgo = subMonths(startOfDay(new Date()), 3);

  // Define an array of types to consider for deletion
  const typesToDelete = [
    "Relever de note",
    "Attestation de présence",
    "Demande de départ",
  ]; // Add your specific types here

  // Delete demands with status "Terminer" and specific types
  await DemandeDocument.deleteMany({
    statut: "Terminer",
    type: { $in: typesToDelete },
    createdAt: { $lt: threeMonthsAgo }, // Check if dateDebut is more than 3 months ago
  });
});

exports.createDemandeDoc = async (req, res) => {
  let data = req.body;

  const userId = req.user._id;
  data.userId = userId;

  if(!data.type){
    return res.status(400).send({
      message: "Type de demande not found",
    });
  } 

  if(!data.description){
    return res.status(400).send({message: "Description de demande not found"});
  }

  let demandeDoc = new DemandeDocument(data);

  demandeDoc
    .save()
    .then((demandeDoc) => {
      res.status(200).send(demandeDoc);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getDemandesDoc = async (req, res) => {
  try {
    const demandesDoc = await DemandeDocument.find();
    if (!demandesDoc) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }
    res.status(200).json(demandesDoc);
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
};

exports.getDemandeDoc = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const demandeDoc = await DemandeDocument.findById(req.params.id);

    if (!demandeDoc) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }
    res.status(200).json(demandeDoc);
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
};

exports.getDemandesDocByUserId = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).send({
        message: "Id invalide",
      });
    }

    const demandesDocByUserId = await DemandeDocument.find({ userId: userId });

    if (!demandesDocByUserId) {
      return res.status(404).json({
        message: "Aucune demande trouvée",
      });
    }

    res.status(200).json(demandesDocByUserId);
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.updateDemandeDoc = async (req, res) => {
    try {

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).send({
          message: "Id invalide"
        });
      }

      const newData = req.body;

      const updateDemandeDoc = await DemandeDocument.findByIdAndUpdate(req.params.id, newData, { new: true });
      
      if (!updateDemandeDoc) {
        return res.status(404).send({
          message: "Demande document not updated"
        });
      }
  
      res.status(200).send(updateDemandeDoc);
    } catch (err) {
      res.status(500).send(err);
    }
};

exports.deleteDemandeDoc = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send({
        message: "Id invalide"
      });
    }
    const deleteDemandeDoc = await DemandeDocument.findByIdAndDelete(req.params.id);
    // cons4
    if (!deleteDemandeDoc) {
      return res.status(404).send({
        message: "Demande document not deleted"
      });
    }

    res.status(200).send(deleteDemandeDoc);
  } catch (err) {
    res.status(500).send(err);
  }
};
