const User = require('../models/User.js');
const Entreprise = require('../models/Enterprise.js');


const addEntrepriseAdmin = async (req, res, next) => {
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



const addEntreprise = async (req, res, next) => {

  const { name, email, phone, description, physiqualAddress, logoUrl, siteWeb, datePaiement, dateProchainPaiment,
          montant, referenceFacture, matriculeFiscal, etat, codePostal, ville } = req.body;

  console.log('add entreprise endpoint...', name, email, phone, description, physiqualAddress, logoUrl, siteWeb, datePaiement, dateProchainPaiment,
          montant, referenceFacture, matriculeFiscal, etat, codePostal, ville);

  try {
    const newEntreprise = new Entreprise({ name, email, phone, description, physiqualAddress, logoUrl, siteWeb, datePaiement, dateProchainPaiment, montant, referenceFacture, matriculeFiscal, etat, codePostal, ville });
    await newEntreprise.save();
    res.status(201).json({
      message: 'new entreprise added successfully...'
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error['message']
    })
  }
      
  return res.status(200).json({message: 'entreprise added'});

}




module.exports = { addEntrepriseAdmin, addEntreprise };