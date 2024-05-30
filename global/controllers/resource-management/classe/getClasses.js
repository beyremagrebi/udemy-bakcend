const mongoose = require("mongoose");
const Salle = require("../../../models/Salle");
const Classe = require("../../../models/Classe");
const Facility = require("../../../models/Facility");
const Speciality = require("../../../models/Speciality");

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes/:enterpriseId
exports.getClassesByFacilityId = async (req, res) => {
  const {facilityId} = req.params

  try {
    // (todo : authorization part...)

    if (
      !mongoose.isValidObjectId(facilityId) ||
      !(await Facility.findById(facilityId))
    ) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid facility id" });
    }

    const classes = await Classe.find({ facilityId }).populate("level semester");
    for(const classe of classes){
      if(classe.level){
        const specialitieAffecte = await Speciality.findById(classe.level.speciality).populate("departement");
        classe.level.speciality = specialitieAffecte;
      }
      
    }
    res.status(200).json(classes);
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};
  //------------------------

  exports.getClassesByLevel = async(req,res) =>{
    const {level} = req.params;
    try {
      const classes = await Classe.find({ level: level }).populate("level departementId specialitie");
      res.status(200).json(classes)
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  }
  /**
   * @description get classe by id
   * @author Aziz Guennichi
   * @param {object} req - Express request object.
   * @param {object} res - Express response object.
   */
  exports.getClasseById = async (req,res) =>{
    const {code} = req.params;
    try {
      const classe = await Classe.findOne({code}).populate({
        path: "level",
        populate: [
          { path: "modules",populate:[{path:"subjects"}] },
          
          { path: "subjects" }
        ],
      }).populate({
        path:"semester",
        populate:[
          {path:"period"}
        ]
      })

      if(classe.level){
        const specialityAffecte = await Speciality.findById(classe.level.speciality).populate("departement");
        classe.level.speciality = specialityAffecte;
      }
      

      classe 
      ? res.status(200).json(classe) 
      : res.status(404).json({message: "classe not found"})
    } catch (error) {
      res.status(500).json({message:error.message})
    }
  }
  //------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
  /**
   * @description Retrieves classes filtered by name and salle ID for a given enterprise.
   * @author Aziz Guennichi
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   */
  exports.getClassesBySearch = async (req, res) => {
    const { departementId } = req.params;
    const { salleId } = req.params;
    const name = req.query.name;
    try {
      // Retrieve all classes for the given enterprise
      const classe = await Classe.find({ departementId });
      // Retrieve the salle given the salle ID
      const salle = await Salle.findById(salleId);
      // Filter classes to only include those that are in the given salle.
      const filtredClassesInSalle = classe.map((classe) => {
        const isInSalle = classe.classrooms.includes(salle._id);
        return {
          ...classe.toObject(),
          isInSalle,
        };
      });
      // If a name filter is provided, further filter the classes by name.
      if (name) {
        const filtredClasse = filtredClassesInSalle.filter((classe) => {
          return classe.name.toLowerCase() === name.toLowerCase();
        });
        return res.status(200).json(filtredClasse);
      }
      // Return all filtered classes if no name filter is provided.
      res.status(200).json(filtredClassesInSalle);
    } catch (error) {
      // Handle any errors that occur during the process.
      res.status(500).json({ error: error.message });
    }
  };
  
  //------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-classroomId/:classroomId
  exports.getClassesByClassroomId = async (req) => {
    //--------------------------------------------------------------TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO--TODO
    const classroomId = req.params["classroomId"];
    console.log(classroomId);
  };
  
  exports.getClassesByPagination = async(req,res) =>{
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const {facilityId} = req.params;
    try {
      // if the req.params.facilityId is not valid or if it does not exist in our documents of facilities...
      if(!mongoose.isValidObjectId(facilityId) || !(await Facility.findById(facilityId))){
        // return an 404 error
        return res.status(404).json({message:"Invalid facility id"})
      }
      // if size is not valid
      if(size === 0){
        // return an empty array
        return res.status(200).json([]);
      }
      // find the classes and limit them to the page count and the size count
      const classes = await Classe.find({facilityId}).populate("level departementId specialitie")
      .limit(size)
      .skip(page);
      res.status(200).json(classes);
    } catch (error) {
      console.log(error);
      res.status(500).json({message:"Internal server error"})
    }
  }
