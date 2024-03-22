const DemandeEvent = require("../../models/DemandeEvent");

exports.addEvent = async (req, res) => {
  let data = req.body;
  data.creerPar = req.user._id;

  const newEvent = new DemandeEvent(data);
  if (req.file) {
    newEvent.image = req.file.filename;
  }

  if (!data.coOrganisateurs) {
    newEvent.coOrganisateurs = [];
  }

  if (typeof data.coOrganisateurs === "string") {
    newEvent.coOrganisateurs = data.coOrganisateurs.split(",");
  }

  if (!data.datesRecurrenceEvent) {
    newEvent.datesRecurrenceEvent = [];
  }

  if (typeof data.datesRecurrenceEvent === "string") {
    newEvent.datesRecurrenceEvent = data.datesRecurrenceEvent.split(",");
  }

  newEvent
    .save()
    .then((ajouterEvent) => {
      res.status(200).send(ajouterEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getAllEvents = async (req, res) => {
  DemandeEvent.find()
    .then((events) => {
      res.status(200).send(events);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.getEventById = async (req, res) => {
  const id = req.params.id;
  DemandeEvent.findById({ _id: id })
    .then((event) => {
      res.status(200).send(event);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.updateEvent = (req, res) => {
  const newData = req.body;
  const id = req.params.id;

  if (req.file) {
    newData.image = req.file.filename;
  }

  if (typeof newData.coOrganisateurs === "string") {
    newData.coOrganisateurs = newData.coOrganisateurs.split(",");
  }

  if (typeof newData.datesRecurrenceEvent === "string") {
    newData.datesRecurrenceEvent = newData.datesRecurrenceEvent.split(",");
  }

  DemandeEvent.findByIdAndUpdate({ _id: id }, newData, { new: true })
    .then((updatedEvent) => {
      res.status(200).send(updatedEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

exports.deleteEvent = async (req, res) => {
  const id = req.params.id;
  DemandeEvent.findByIdAndDelete({ _id: id })
    .then((deletedEvent) => {
      res.status(200).send(deletedEvent);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
};

