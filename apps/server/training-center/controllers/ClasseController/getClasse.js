const Facility = require("../../../global/models/Facility");
const User = require("../../../global/models/User");
const Classe = require("../../models/Classe");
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
      if (user.role !== 'admin' && user.role !== 'company-admin' && user.role !== 'editor') return res.status(444).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin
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
  async getStudentsByClasse(req, res) {
    const { id } = req.params; // Extracting class ID from request parameters

    console.log(id, ": id")
    try {
      // if(user.role !== 'admin') return res.status(400).json({ message: "You are not allowed to make this action" }); // Ensuring the user is an admin
      // Finding the class by its ID
      const classe = await Classe.findById(id).populate([
        {
          path: "students",
          populate: [
            { path: "classe" },
            { path: "classes" }
          ]
        }
      ]);
      if (!classe) return res.status(404).json({ message: "Classe non trouvée" });

      // Extracting students from the class
      let students = classe.students;

      // Sorting students alphabetically by first name
      students.sort((a, b) => a.lastName.localeCompare(b.lastName));

      // eturn all students in one array

      return res.status(200).json({ students });


    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  /**
 * This method retrieves all classes associated with a specific scholarityConfigId.
 * @author ghayeth bouraoui
 * @param {object} req 
 * @param {object} res 
 */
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

  async getUsersByClasseId(req, res) {
    const facilityId = req.params.facilityId;
    const classeId = req.params.classeId;
    const role = "student";

    try {
      const facility = await Facility.findById(facilityId).populate("users");
      const classe = await Classe.findById(classeId);

      if (!classe) {
        return res.status(404).json({ message: "Classe not found" });
      }

      if (!facility || !facility.users) {
        return res.status(404).json({ message: "Facility or users not found" });
      }

      const studentsInClasse = facility.users.filter(user => {
        return user.role === role && user.classes && user.classe == classe._id.toString();
      });

      const studentsNotInClasse = facility.users.filter(user => {
        return user.role === role && (!user.classes || !user.classe != classe._id.toString());
      });


      res.status(200).json({ studentInSpecificClasse: studentsInClasse, studentsWithoutClasse: studentsNotInClasse });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  },

  async getClassesByRole(req, res) {
    const userId = req.user._id;
    const { scholarityConfigId } = req.params;
    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      let classes;
      if (user.role === 'instructor') {
        // Finding all classes associated with the provided instructor ID and scholarityConfigId
        classes = await Classe.find({ 'subjects_instructors.instructor': userId, scholarityConfigId }).populate({
          path: 'subjects_instructors.subject',
          model: 'SubjectCenter'
        })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          }).populate({
            path: 'students',
            model: 'User'
          });
      } else if (user.role === 'student') {
        // Finding all classes where the provided student ID is in the 'students' array and scholarityConfigId
        classes = await Classe.find({ students: userId, scholarityConfigId }).populate({
          path: 'subjects_instructors.subject',
          model: 'SubjectCenter'
        })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          }).populate({
            path: 'students',
            model: 'User'
          });
      } else {
        // Fetch all classes with scholarityConfigId
        classes = await Classe.find({ scholarityConfigId }).populate({
          path: 'subjects_instructors.subject',
          model: 'SubjectCenter'
        })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          }).populate({
            path: 'students',
            model: 'User'
          });
      }

      res.status(200).json(classes); // Sending the retrieved classes as a JSON response
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getClassesByRolePagination(req, res) {
    const userId = req.user._id;
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination; // Default values for pagination
    const { search } = req.query; // Extract search from query parameters for search
    let { name, subjectId, instructorId, nbrStudents,coursesCount} = req.query; // Extract search from query parameters for search
    try {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Build the search criteria based on the role, scholarityConfigId, and optional search
      let searchCriteria = { scholarityConfigId };

      if (name) {
        searchCriteria = {
          ...searchCriteria,
          name: { $regex: `^.*${name}.*`, $options: "i" },
        };
      }
      if (subjectId) {
        searchCriteria = {
          ...searchCriteria,
          "subjects_instructors.subject": subjectId,
        };

      }
      if (instructorId) {
        searchCriteria = {
          ...searchCriteria,
          "subjects_instructors.instructor": instructorId,
        };
      }
      // Number of students filter
      if (nbrStudents) {
        switch (nbrStudents) {
          case 'less30':
            searchCriteria.$expr = { $lt: [{ $size: "$students" }, 30] };
            break;
          case '30to50':
            searchCriteria.$expr = { 
              $and: [
                { $gte: [{ $size: "$students" }, 30] },
                { $lte: [{ $size: "$students" }, 50] }
              ]
            };
            break;
          case 'more50':
            searchCriteria.$expr = { $gt: [{ $size: "$students" }, 50] };
            break;
        }
      }
      // Course count filter
      if (coursesCount) {
        // First get all classes that match other criteria
        let baseQuery = Classe.find(searchCriteria);

        // Then filter by course count in memory
        let allClasses = await baseQuery.lean();
        
        const filteredClasses = allClasses.filter(classe => {
            // Calculate total subjects_instructors
            const totalCourses = classe.subjects_instructors?.length || 0;

            // Apply filter based on coursesCount parameter
            switch (coursesCount) {
                case 'less5':
                    return totalCourses < 5;
                case '5to10':
                    return totalCourses >= 5 && totalCourses <= 10;
                case 'more10':
                    return totalCourses > 10;
                default:
                    return true;
            }
        });

        // Get just the IDs for pagination
        const filteredClassIds = filteredClasses.map(c => c._id);
        
        // Update search criteria to only include these IDs
        searchCriteria._id = { $in: filteredClassIds };
      }
      // // If search is provided, add a case-insensitive regex search for class search
      // if (search) {
      //   searchCriteria.name = { $regex: search, $options: 'i' }; // Case-insensitive search
      // }

      let classes;
      let totalClasses;
      if (user.role === 'instructor') {
        // Finding all classes associated with the provided instructor ID and scholarityConfigId
        classes = await Classe.find({
          ...searchCriteria,
          'subjects_instructors.instructor': userId
        })
          .populate({
            path: 'subjects_instructors.subject',
            model: 'SubjectCenter'
          })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          })
          .populate({
            path: 'students',
            model: 'User'
          })
          .skip((page - 1) * limit)
          .limit(limit);
        totalClasses = await Classe.countDocuments({
          ...searchCriteria,
          'subjects_instructors.instructor': userId
        });
      } else if (user.role === 'student') {
        // Finding all classes where the provided student ID is in the 'students' array and scholarityConfigId
        classes = await Classe.find({
          ...searchCriteria,
          students: userId
        })
          .populate({
            path: 'subjects_instructors.subject',
            model: 'SubjectCenter'
          })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          })
          .populate({
            path: 'students',
            model: 'User'
          })
          .skip((page - 1) * limit)
          .limit(limit);
        totalClasses = await Classe.countDocuments({
          ...searchCriteria,
          students: userId
        });
      } else {
        // Fetch all classes with scholarityConfigId
        classes = await Classe.find(searchCriteria)
          .populate({
            path: 'subjects_instructors.subject',
            model: 'SubjectCenter'
          })
          .populate({
            path: 'subjects_instructors.instructor',
            model: 'User'
          })
          .populate({
            path: 'students',
            model: 'User'
          })
          .skip((page - 1) * limit)
          .limit(limit);
        totalClasses = await Classe.countDocuments(searchCriteria);
      }

      // Sending the retrieved classes with pagination details
      res.status(200).json({
        data: classes,
        totalPages: Math.ceil(totalClasses / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error); // Logging any errors that occur
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
  ,
  async getStudentsWithoutClasse(req, res) {
    const facilityId = req.params.facilityId;
    const role = "student";

    try {
      // Find facility and populate users
      const facility = await Facility.findById(facilityId).populate("users");

      if (!facility) {
        return res.status(404).json({ message: "Facility not found" });
      }

      // Get all students in the facility
      const students = facility.users.filter(user => user.role === role);

      // Filter out students who have classes associated
      const studentsWithoutClasse = students.filter(student => !student.classes || student.classes.length === 0);

      res.status(200).json(studentsWithoutClasse);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  },
  async getStudentsWithoutClassePagination(req, res) {
    const facilityId = req.params.facilityId;
    const role = "student";
    const { page, limit } = req.pagination;
    const search = req.query.search ? req.query.search.toLowerCase() : '';

    try {
      // Find facility and populate users
      const facility = await Facility.findById(facilityId).populate("users");

      if (!facility) {
        return res.status(404).json({ message: "Facility not found" });
      }

      // Get all students in the facility
      const students = facility.users.filter(user => user.role === role);

      // Apply search filter
      const filteredStudents = students.filter(student =>
        student.firstName.toLowerCase().includes(search) ||
        student.lastName.toLowerCase().includes(search) ||
        student.phoneNumber.toLowerCase().includes(search)
      );

      // Filter out students who have classes associated
      const studentsWithoutClasse = filteredStudents.filter(student => !student.classes || student.classes.length === 0);

      // Pagination logic
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      const paginatedStudents = studentsWithoutClasse.slice(startIndex, endIndex);

      res.status(200).json({
        data: paginatedStudents,
        totalPages: Math.ceil(studentsWithoutClasse.length / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  }


}
