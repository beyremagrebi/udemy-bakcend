const Departement = require("../../../models/Departement");
const Domaine = require("../../../models/Domaine");

/**
 * Updates a department by its ID
 * @author Aziz guennichi
 * @param {object} req - The request object
 * @param {object} res - The response object
 * @param {function} next - The next middleware function
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.updateDepartement = async (req, res) => {
    // Get the department ID from the request parameters
    const { code } = req.params;
    try {
     if(req.body.name === ""){
        return res.status(400).json({ message: "Name is required" });
       }
       const departement = await Departement.findOne({code});
       if(!departement){
        return res.status(404).json({message:"Departement not found"});
       }
       const otherDepartements = await Departement.find({facility:departement.facility});
       let dublicateNameFound = false;
       otherDepartements.forEach((d)=>{
        if(d.name.toUpperCase() === req.body.name.toUpperCase() && d.code !== code){
          dublicateNameFound = true;
        }
       });
       if(dublicateNameFound){
        return res.status(400).json({ message: `Le nom du departement existant :${req.body.name}, merci de saisir un autre nom !` });
       }


       departement.name = req.body.name;
       await departement.save();
       res.status(200).json({message:"Departement updated successfully"});
    } catch (error) {
      // If there was an error updating the department, pass it to the error handler middleware
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  };

  exports.updateDepartementDomaine = async(req,res) =>{
    const {code} = req.params;
    try {
      const departement = await Departement.findOne({code});
      if(!departement){
        return res.status(404).json({message:"Departement not found"});
      }
      const oldDomaine = await Domaine.findById(departement.domaine);
      const domaine = await Domaine.findOne({code:req.body.domaine});
      if(!domaine){
        return res.status(404).json({message:"Domaine not found"});
      }
      if(oldDomaine){
        oldDomaine.departements = oldDomaine.departements.filter((d) => d.toString() !== departement._id.toString());
        await oldDomaine.save();
      }
      departement.domaine = domaine._id;
      await departement.save();
      domaine.departements.push(departement._id);
      await domaine.save();
      res.status(200).json({message:"Departement updated successfully"});
    } catch (error) {
      console.log(error);
      return res.status(500).json({message:"Internal server error"});
    }
  }