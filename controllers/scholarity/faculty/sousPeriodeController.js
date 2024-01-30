const { UniversityScholarityConfig } = require('../../../models/scholarity/ScholarityConfig.js');
const SousPeriode = require('../../../models/scholarity/faculty/SousPeriode.js');





module.exports = {
  async CreateSousPeriode(req, res) {
    const sp = req.body; // Assuming the request body is an array of sp objects
    try {
      const user = req.user;
      let scholarityConfigId;

      if (user.role === 'company-admin') {
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
      } else {
        scholarityConfigId = user.scholarityConfigId;
      }

      //check if the scholarityConfigId is valid
      const scholarityConfig = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!scholarityConfig) {
        return res.status(400).json({ message: 'scholarityConfigId is not valid' });
      }

      //for each sp object, create a new sp
      let newSp = await SousPeriode.create({ ...sp, scholarityConfigId });

      //update the scholarityConfig
      scholarityConfig.sousPeriodes.push(newSp._id);
      await scholarityConfig.save();

      return res.status(200).json({ message: 'Sous periode created successfully', newSp });



    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
  async getAllSousPeriodes(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const sousPeriodes = await SousPeriode.find({ scholarityConfigId });
      res.status(200).json(sousPeriodes);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneSousPeriode(req, res) {
    const { sousPeriodeId } = req.params;
    try {
      const sousPeriode = await SousPeriode.findById(sousPeriodeId);
      if (!sousPeriode) return res.status(404).json({ message: "Sous periode non trouvé" });
      res.status(200).json(sousPeriode);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteSousPeriode(req,res) {
    const {id} = req.params;
    try {
      const sousPeriode = await SousPeriode.findById(id);
      if(!sousPeriode) return res.status(404).json({message:"Sous periode not found"});
      const config = await UniversityScholarityConfig.findById(sousPeriode.scholarityConfigId);
      config && config.sousPeriodes.pull(sousPeriode._id);
      config && await config.save();
      await sousPeriode.deleteOne();
      res.status(200).json({message:"Sous periode deleted"});
    } catch (error) {
      console.log(error);
      res.status(500).json({message:"Internale Server Error"});
    }
  }
}
