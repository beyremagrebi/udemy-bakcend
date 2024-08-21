const Moyenne = require("../models/Moyene");
const Subject = require("../models/Subject");

exports.createAndCalculMoyenne = async(req,res) => {
  try {
    const moyenes = req.body;
    for(const moyenne of moyenes) {
      const subject = await Subject.findById(moyenne.subjectId);
      if(!subject) return res.status(400).json({message:"Subject not found"});
      
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({message:"Internal Server Error"});
  }
}

