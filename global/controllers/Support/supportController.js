const Support = require("../../models/Support/support") ;

const createSupport = async (req, res) => {
    try {
     const data = req.body ; 
    
      let support = new Support(data) ;
      if (data.nom.length < 2) {
        return res.status(404).send({ message: "Nom doit contenir au moins 2 caractères" });
      }
      if (data.description.length < 5) {
        return res.status(404).send({ message: "Description doit contenir au moins 5 caractères" });
      }
      if (req.files) {
        for (let file of req.files) {
          support.fichiers.push(file.filename);
        }
      }


        const savedSupport = await support.save();
        res.status(201).json(savedSupport);
    } catch (err) {
        res.status(500).json(err.message );
    }
};

const getAllSupports = async (req, res) => {
    try {
        const supports = await Support.find();
        res.json(supports);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getSupportById = async (req, res) => {
    try {
        const support = await Support.findById(req.params.id);
        if (!support) return res.status(404).json({ message: "Support not found" });
        res.json(support);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const updateSupport = async (req, res) => {
    try {
          const id = req.params.id ; 
        const newData = req.body ;

        if (newData.fichiers === undefined) {
            newData.fichiers = [];
          }
          if (typeof newData.fichiers === "string") {
            newData.fichiers = newData.fichiers.split(",");
          }
          if (req.files && req.files.length > 0) {
            for (let file of req.files) {
              newData.fichiers.push(file.filename);
            }
          }
        const support = await Support.findByIdAndUpdate(id, newData, { new: true });
       
        if (!support) {
            return res.status(404).send({ message: "Support not found" })
        }

        res.status(200).json(support);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const deleteSupport = async (req, res) => {
    try {
        const support = await Support.findByIdAndDelete(req.params.id);
        if (!support) return res.status(404).json({ message: "Support not found" });
        res.json({ message: "Support deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


module.exports = {
    createSupport,
    getAllSupports,
    getSupportById,
    updateSupport,
    deleteSupport
};