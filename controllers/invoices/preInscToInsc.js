const mongoose = require('mongoose');
const Inscription = require('../../models/Inscription');
const { createChangePasswordLink } = require('../user/userHelper');


const preInscToInsc = async (req, res, next) => {
  const id = req.params.id;
  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid pre-inscription id" });
    }

    const preInscFact = await Inscription.findById(id);

    // guard (check if the type is pre-insc)
    if (!preInscFact || preInscFact.type !== 'pre-insc') {
      return res.status(500).json({ message: 'there is no pre-inscription invoice with the given id' });
    }

    console.log('translate pre inscription to inscription process...');

    // send the invitation email to the student... 
    await createChangePasswordLink(preInscFact.recipient.id);

    // change the document type (pre-insc -to-> insc)
    preInscFact.type = 'insc';
    await preInscFact.save();

    return res.status(200).json({ message: 'pre-inscription to inscription successfully...'}); 
  } catch (error) {
    console.trace(error);
    res.status().json({ message: error.message });
  }
}

module.exports = { preInscToInsc };
