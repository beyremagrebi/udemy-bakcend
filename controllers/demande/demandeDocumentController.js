const DemandeDocument = require("../../models/DemandeDocument");

exports.createDemandeDoc = async (req, res) => {
  let data = req.body;

  const userId = req.user._id;
  data.userId = userId;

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

exports.getDemandesDoc = (req, res) => {
  DemandeDocument.find()
    .then((demandesDoc) => {
      res.status(200).json(demandesDoc);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getDemandeDoc = (req, res) => {
  const id = req.params.id;
  DemandeDocument.findById({ _id: id })
    .then((demandeDoc) => {
      res.status(200).send(demandeDoc);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getDemandesDocByUserId = (req, res)=>{
  const userId = req.params.userId;
  DemandeDocument.find({ userId: userId })
  .then((demandesDocByUserId) => {
      res.status(200).json(demandesDocByUserId);
    })
  .catch((err) => {
      res.status(500).send(err);
    });
}

exports.updateDemandeDoc = (req, res) => {
  const id = req.params.id;
  const newData = req.body;
  DemandeDocument.findByIdAndUpdate({ _id: id }, newData, { new: true })
    .then((updateDemandeDoc) => {
      res.status(200).send(updateDemandeDoc);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.deleteDemandeDoc = (req, res) => {
  const id = req.params.id;
  DemandeDocument.findByIdAndDelete({ _id: id })
    .then((deleteDemandeDoc) => {
      res.status(200).send(deleteDemandeDoc);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};
