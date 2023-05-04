const User = require('../models/User.js');


const addEntreprise = async (req, res, next) => {
    const { firstName, lastName, email, phoneNumber, address, imageUrl, password, stateZip, entreprise, role, siteWeb,
              datePaiement, dateProchainPaiment, montant, referenceFacture, matriculeFiscal, etat, } = req.body;

    
    // first step is to check if there is any other user with the same email
    let isEmailExist = undefined;
    try {
        isEmailExist = await User.findOne({ email: email });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            message: error.message,
        });
    }

    if(isEmailExist) {
        console.log("the email is alrady attached to an existing user account");
        return res.status(401).json({
            message: "the email is alrady attached to an existing user account"
        });
    }


    try {
      const newUser = new User({
        firstName,
        lastName,
        email,
        phoneNumber,
        address,
        imageUrl,
        password,
        stateZip,
        entreprise,
        role: "entreprise",
        siteWeb,
        datePaiement,
        dateProchainPaiment,
        montant,
        referenceFacture,
        matriculeFiscal,
        etat,
      });
      await newUser.save();
      res.status(201).json({
        message: "new entreprise added succussfully...",
      });
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  
    next();
}



module.exports = { addEntreprise };