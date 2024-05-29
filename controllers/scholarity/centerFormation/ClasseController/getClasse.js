
const Facility = require("../../../../models/Facility");
const User = require("../../../../models/User");
const Classe = require("../../../../models/scholarity/centerFormation/Classe");
/**
   * This method retrieves all classes associated with a specific scholarityConfigId.
   * @author kamel fardi
   * @param {object} req 
   * @param {object} res 
   */
module.exports = {
async getAllClasses(req, res) {
  const user = req.user; // Extracting the user from the request object
    const { scholarityConfigId } = req.params; // Extracting scholarityConfigId from request parameters
    try {
      // if(user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin
      // Finding all classes associated with the provided scholarityConfigId and populating related fields
      const classes = await Classe.find({ scholarityConfigId }).populate({
        path: 'subjects_instructors.subject',
        model: 'SubjectCenter'
      })
      .populate({
        path: 'subjects_instructors.instructor',
        model: 'User'
      });
      res.status(200).json(classes); // Sending the retrieved classes as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },

  // This method retrieves information about a specific class based on its ID.
  async getOneClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID
      const classe = await Classe.findById(id)
      // .select('-students') // Excluding students from the response
      .populate({
        path: 'subjects_instructors.subject',
        model: 'SubjectCenter'
      })
      .populate({
        path: 'subjects_instructors.instructor',
        model: 'User'
      });
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found
      res.status(200).json(classe); // Sending the retrieved class as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },
  async  getStudentsByClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    const user = req.user; // Extracting the user from the request object
    try {
        // if(user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin
        // Finding the class by its ID
        const classe = await Classe.findById(id).populate('students');
        if (!classe) return res.status(404).json({ message: "Classe non trouvée" }); 
  
        // Extracting students from the class
        let students = classe.students;
  
        // Sorting students alphabetically by first name
        students.sort((a, b) => a.lastName.localeCompare(b.lastName));
  
        // eturn all students in one array
        
            return res.status(200).json({ students});
            
        
    } catch (error) {
        console.log(error); // Logging any errors that occur
        res.status(500).json({ message: "Internal Server Error" }); 
    }
  },
  async getSubjectsByClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters
    try {
      // Finding the class by its ID and populating the subjects
      const classe = await Classe.findById(id).populate('subjects_instructors.subject');
      if (!classe) return res.status(404).json({ message: "Classe not found" }); // Handling if the class is not found

      // Extracting subjects from the class
      const subjects = classe.subjects_instructors.map(si => si.subject);

      res.status(200).json(subjects); // Sending the retrieved subjects as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" }); // Sending a generic internal server error response
    }
  },

  async getUsersByClasseId  (req, res)  {
    // get the users have status enAttente
  
    const facilityId = req.params.facilityId;
    const classeId = req.params.classeId;
    const role = "student"; // Assuming the role value is passed in the query parameter
  
    try {
      // Use the Enterprise model to find an enterprise by ID and populate its user data
      const facility = await Facility.findById(facilityId).populate(
        "users"
      );
      const classe = await Classe.findById(classeId);
      if (!classe) {
        return res.status(404).json({ message: "Classe not found" })
      }
      // console.log(enterprise);
      if (!facility || !facility.users) {
        // if enterprise or users not found
        return res.status(404).json({ message: "Facility or users not found" });
      }
      // Filter the enterprise's users array to include only those with a matching role
      const studentsWithoutClasse = facility.users.filter((user) => {
        if (user.role === role && !user.classe) {
          // Test the user's role against the regular expression, returning true if it matches
          return true;
        }
        // If the user has no role or etat, exclude them from the results
        return false;
      });
      const studentsInClasse = facility.users.filter((user) => {
        if (user.role === role && user.classe && user.classe.toString() === classe._id.toString()) {
          return true;
        }
        // If the user has no role or etat, exclude them from the results
        return false;
      })
      // If the user search is successful, send a 200 response with a JSON body containing the found users
      res.status(200).json({ studentsWithoutClasse: studentsWithoutClasse, studentInSpecificClasse: studentsInClasse });
    } catch (error) {
      console.log(error);
      res
        .status(500)
        .json({ message: "Internal server error", error: error.message });
    }
  },
  
}