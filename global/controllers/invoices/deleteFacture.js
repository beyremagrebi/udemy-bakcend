const fs = require('fs');
const path = require('path');
const Inscription = require("../../models/Inscription");
const mongoose = require('mongoose');
exports.deleleteInscription = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate id
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid inscription ID' });
    }

    // Find the inscription by ID
    const inscription = await Inscription.findById(id);
    if (!inscription) {
      return res.status(404).json({ message: 'Inscription not found' });
    }

    // Construct the path to the PDF file associated with the inscription
    const pdfFilePath = path.join(
      process.env.UPLOADS_FOLDER, 
      `enterprise-${inscription.enterpriseId}`, 
      'invoices', 
      `${inscription.numeration}.pdf`
    );
    
    // Delete the PDF file if it exists
    if (fs.existsSync(pdfFilePath)) {
      fs.unlinkSync(pdfFilePath);
      console.log('PDF file deleted:', pdfFilePath);
    } else {
      console.log('No PDF file found for this inscription.');
    }

    // Delete the inscription from the database
    await inscription.deleteOne();

    // Respond with success
    res.status(200).json({ message: 'Inscriptio, Has been Deleted ' });
  } catch (error) {
    console.error('Error deleting inscription:', error);
    res.status(500).json({ message: 'An error occurred while deleting the inscription' });
  }
};


