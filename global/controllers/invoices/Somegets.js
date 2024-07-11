
const express = require('express');
const User = require('../../models/User');

const getEmmeteur = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find the user and populate the enterprise associated with the user
    const user = await User.findById(userId).populate({
      path: 'enterprise', // Correct path based on your User schema
      model: 'Enterprise' // Ensure the correct model is populated
    });

    if (!user || !user.enterprise) {
      return res.status(404).json({ message: 'Enterprise not found' });
    }

    const entreprise = user.enterprise;

    // Prepare the response
    const response = {
      société: entreprise.name,
      matriculeFiscal: entreprise.serialNumber,
      contact: entreprise.phone,
      adresse: entreprise.physiqualAddress,
      pays: entreprise.country,
      adresseEmail: entreprise.email,
    };

    // Send the response
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching Émetteur details:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getEmmeteur };

