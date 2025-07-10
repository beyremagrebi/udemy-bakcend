const User = require("../../models/User")
const { default: mongoose } = require("mongoose")
const Facility = require("../../models/Facility")
const ClassFaculty = require("../../../faculty/models/Classe")
const Subject = require("../../../faculty/models/Subject")
const SubjectType = require("../../../faculty/models/SubjectType")
const DayEnum = require("../../../enums/DayEnum")
const Rules = require("../../models/Rules")

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
/**
 * get All users in a specefic enterprise
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllUsers = async (req, res) => {
  // Extract the enterpriseId from the request parameters
  const facilityId = req.params.facilityId
  try {
    if (!mongoose.isValidObjectId(facilityId)) {
      return res.status(404).json({ message: "Facility not found" })
    }
    // Use the User model to find all users associated with the enterprise ID
    const users = await User.find({ facility: facilityId })
      // Populate the users with their corresponding enterprise data
      .populate("facility")

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(users)
  } catch (error) {
    // If an error occurs, send a 500 response with the error as the JSON body
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

//--------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-users-by-role/:enterpriseId?role=
/**
 * Get all users by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getAllUsersByRole = async (req, res) => {
  // Extract the enterpriseId from the request parameters
  const facilityId = req.params.facilityId
  // Create a regular expression from the query parameter 'role' to match user roles case-insensitively
  const role = req.query.role.toLowerCase()

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(facilityId).populate("users")
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }
    // Filter the enterprise's users array to include only those with a matching role
    const data = facility.users.filter((user) => {
      // If the user has no role, exclude them from the results
      if (!user.role) {
        return false
      }
      // Test the user's role against the regular expression, returning true if it matches
      return user.role.toLowerCase() === role
    })

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

exports.getAllUsersByRolePagination = async (req, res) => {
  const facilityId = req.params.facilityId
  const role = req.query.role.toLowerCase()
  const {
    subjectId,
    search: searchQuery,
    status,
    dateDebut,
    dateFin,
    permissionCategory
  } = req.query
  const { page, limit } = req.pagination

  try {
    // Find the facility by ID and populate users
    const facility = await Facility.findById(facilityId).populate("users")
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }

    if (subjectId) {
      // First, find the subject document
      const subject = await Subject.findOne({ _id: subjectId }).populate(
        "types"
      )
      if (subject) {
        // Use `$in` to find all `SubjectType` documents with `_id` in `subject.subjectTypesIds`
        const subjectTypes = [...subject.types]
        if (subjectTypes) {
          const allInstructorIds = []
          for (const type of subjectTypes) {
            for (const instructor of type.profs) {
              allInstructorIds.push(instructor)
            }
          }
          //Remove duplicates
          const uniqueInstructorIds = [...new Set(allInstructorIds)]
          // Fetch all unique `User` documents
          const users = await User.find({ _id: { $in: uniqueInstructorIds } })

          // Pagination logic
          const startIndex = (page - 1) * limit
          const endIndex = page * limit
          const paginatedUsers = users.slice(startIndex, endIndex)

          return res.status(200).json({
            data: paginatedUsers,
            totalUsers: users.length,
            totalPages: Math.ceil(users.length / limit),
            currentPage: page,
          })
        }
      } else {
        const users = []
        const startIndex = (page - 1) * limit
        const endIndex = page * limit
        const paginatedUsers = users.slice(startIndex, endIndex)

        return res.status(200).json({
          data: paginatedUsers,
          totalUsers: users.length,
          totalPages: Math.ceil(users.length / limit),
          currentPage: page,
        })
      }
    }
    // Process date range parameters
    let startDate, endDate;
    if (dateDebut) {
      startDate = new Date(dateDebut);
      startDate.setHours(0, 0, 0, 0); // Start of the day
    }
    if (dateFin) {
      endDate = new Date(dateFin);
      endDate.setHours(23, 59, 59, 999); // End of the day
    }
    // Optimisation: Récupérer toutes les règles en une seule requête
    const userIds = facility.users.map(user => user._id);
    const rules = permissionCategory
      ? await Rules.find({
        user: { $in: userIds },
        [`${permissionCategory}.read`]: true
      })
      : [];

    const usersWithPermission = new Set(rules.map(rule => rule.user.toString()));
    // Define the condition function that takes a `user` object and returns true or false
    const condition = (user) => {
      let matchesRole = user.role && user.role.toLowerCase() === role

      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      // Hiring date range filter
      if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }

      // Filtre pour permissionCategory (vérifie automatiquement read: true)
      if (permissionCategory) {
        if (!usersWithPermission.has(user._id.toString())) {
          return false;
        }
      }

      return matchesRole
    }

    // Use the `condition` function in `facility.users.filter`
    const users = facility.users.filter(condition)

    // Pagination logic
    const startIndex = (page - 1) * limit
    const endIndex = page * limit
    const paginatedUsers = users.slice(startIndex, endIndex)

    res.status(200).json({
      data: paginatedUsers,
      totalUsers: users.length,
      totalPages: Math.ceil(users.length / limit),
      currentPage: page,
    })
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}



exports.getAllUsersByFacilityPagination = async (req, res) => {
  const facilityId = req.params.facilityId
  const { page, limit } = req.pagination

  try {
    // Find the facility by ID and populate users
    const facility = await Facility.findById(facilityId).populate("users")
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }



    // Use the `condition` function in `facility.users.filter`
    const users = facility.users;

    // Pagination logic
    const startIndex = (page - 1) * limit
    const endIndex = page * limit
    const paginatedUsers = users.slice(startIndex, endIndex)

    res.status(200).json({
      data: paginatedUsers,
      totalUsers: users.length,
      totalPages: Math.ceil(users.length / limit),
      currentPage: page,
    })
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
/**
 * Get users.etat === active || desactive by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */

exports.getUserByRole = async (req, res) => {
  // Extract the enterpriseId from the request parameters
  const facilityId = req.params.facilityId
  // Convert the query parameter 'role' to lowercase
  const role = req.query.role.toLowerCase()

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(facilityId).populate("users")
    if (!facility) {
      return res.status(404).json({ message: "Enterprise not found" })
    }

    // Filter the enterprise's users array to include only those with a matching role and an 'active' or 'desactive' etat
    const data = facility.users.filter((user) => {
      // If the user has no role or etat, exclude them from the results
      if (!user.role || !user.etat) {
        return false
      }
      // Compare the user's role to the desired role (case-insensitive)
      return (
        user.role.toLowerCase() === role &&
        (user.etat === "active" || user.etat === "desactive")
      )
    })

    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

/**
 * Get users by role
 * @author Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - JSON response with users matching the given role or error message
 */
exports.getUsersByRole = async (req, res) => {
  // Extract role from query parameters
  const role = req.query.role
  try {
    // Find users with the given role
    const users = await User.find({ role: role })
    // Respond with the matching users
    res.status(200).json(users)
  } catch (error) {
    // Respond with error message if there was an issue
    res.status(500).json(error.message)
  }
}
exports.getRoleByUser = async (req, res) => {
  const { id } = req.params
  try {
    const user = await User.findById(id)

    res.status(200).json({ role: user.role })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
exports.getUsersByRolePagination = async (req, res) => {
  // Extract role from query parameters
  const role = req.query.role
  const { page, limit } = req.pagination
  try {
    // Find users with the given role
    const users = await User.find({ role: role })
      .skip((page - 1) * limit)
      .limit(limit)
    // Respond with the matching users
    const totalUsers = await User.countDocuments({ role: role })
    res.status(200).json({
      data: users,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
    })
  } catch (error) {
    // Respond with error message if there was an issue
    res.status(500).json(error.message)
  }
}
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
/**
 * Get users.etat === enAttente by role
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getUserByRoleStatus = async (req, res) => {
  // get the users have status enAttente

  const facilityId = req.params.facilityId
  const role = req.query.role // Assuming the role value is passed in the query parameter
  const status = "enAttente" // Constant for status

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(facilityId).populate("users")
    // console.log(enterprise);
    if (!facility || !facility.users) {
      // if enterprise or users not found
      return res.status(404).json({ message: "Facility or users not found" })
    }
    // Filter the enterprise's users array to include only those with a matching role
    const data = facility.users.filter((user) => {
      if (user.role === role && user.etat === status) {
        // Test the user's role against the regular expression, returning true if it matches
        return true
      }
      // If the user has no role or etat, exclude them from the results
      return false
    })
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
/**
 * Get all responsable by responsableType (B2B,B2C)
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
// Define an asynchronous function called getResponsableByType
exports.getResponsableByType = async (req, res) => {
  // Extract the responsableType from the query parameters
  const responsableType = req.query.responsableType.toUpperCase()
  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(req.params.facilityId).populate(
      "users"
    )

    // If the enterprise is not found, return a 404 response with a JSON body indicating that the enterprise was not found
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }

    // Filter the enterprise's users array to include only those with a matching responsableType
    const data = facility.users.filter((user) => {
      // Check that user.responsableType is defined before comparing it to responsableType
      if (user.responsableType && user.responsableType === responsableType) {
        // BTC || BTB
        return true
      } else {
        return false
      }
    })
    console.log(data)
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}
exports.getInstructorByTypesPagination = async (req, res) => {
  const instructorType = req.query.instructorType
  const { page, limit } = req.pagination
  const {
    search: searchQuery,
    status,
    availableDays: availableDaysParam,
    dateDebut,
    dateFin
  } = req.query;

  try {
    const facility = await Facility.findById(req.params.facilityId).populate({
      path: "users",
      populate: {
        path: "planning",
        model: "InstructorPlanning"
      }
    });
    if (!facility)
      return res.status(404).json({ message: "Facility not found" })
    // Process availableDays parameter
    let availableDays = [];
    if (availableDaysParam) {
      if (Array.isArray(availableDaysParam)) {
        availableDays = availableDaysParam;
      } else if (typeof availableDaysParam === 'string') {
        // Split by comma and remove duplicates
        availableDays = [...new Set(availableDaysParam.split(','))];
      }

      // Validate days are in DayEnum
      availableDays = availableDays.filter(day =>
        Object.values(DayEnum).includes(day)
      );
    }
    // Process date range parameters
    let startDate, endDate;
    if (dateDebut) {
      startDate = new Date(dateDebut);
      startDate.setHours(0, 0, 0, 0); // Start of the day
    }
    if (dateFin) {
      endDate = new Date(dateFin);
      endDate.setHours(23, 59, 59, 999); // End of the day
    }
    const condition = (user) => {
      let matchesRole =
        user.instructorType && user.instructorType === instructorType
      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      // Available days filter
      if (availableDays.length > 0) {
        if (!user.planning || !user.planning.workingDays) {
          return false; // Skip if no planning or workingDays
        }

        // Check if user has all requested days in their workingDays
        const userWorkingDays = user.planning.workingDays.map(wd => wd.day);
        const hasAllDays = availableDays.every(day =>
          userWorkingDays.includes(day)
        );

        matchesRole = matchesRole && hasAllDays;
      }
      // Hiring date range filter
      if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }
      return matchesRole
    }

    let filteredUsers = facility.users.filter(condition)
    // Pagination logic
    const startIndex = (page - 1) * limit
    const endIndex = page * limit
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex)
    const totalPages = Math.ceil(filteredUsers.length / limit)

    // If the user search is successful, send a 200 response with a JSON body containing the found users and pagination metadata
    res.status(200).json({
      data: paginatedUsers,
      totalUsers: filteredUsers.length,
      totalPages: totalPages,
      currentPage: page,
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal Server Error" })
  }
}
exports.getResponsableByTypePagination = async (req, res) => {
  // Extract the responsableType from the query parameters
  const responsableType = req.query.responsableType.toUpperCase()
  const { page, limit } = req.pagination // Extract pagination parameters
  const {
    search: searchQuery,
    companyName,
    status,
    dateDebut,
    dateFin
  } = req.query;


  try {
    // Use the Facility model to find a facility by ID and populate its user data
    const facility = await Facility.findById(req.params.facilityId).populate(
      "users"
    )

    // If the facility is not found, return a 404 response with a JSON body indicating that the facility was not found
    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }
    // Process date range parameters
    let startDate, endDate;
    if (dateDebut) {
      startDate = new Date(dateDebut);
      startDate.setHours(0, 0, 0, 0); // Start of the day
    }
    if (dateFin) {
      endDate = new Date(dateFin);
      endDate.setHours(23, 59, 59, 999); // End of the day
    }
    const condition = (user) => {
      let matchesRole =
        user.responsableType && user.responsableType === responsableType

      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      if (responsableType === "B2B" && companyName) {
        const companyNameRegex = new RegExp(`^.*${companyName}.*$`, "i")
        matchesRole = matchesRole && companyNameRegex.test(user.coporationName)
      }
      // Hiring date range filter
      if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }
      return matchesRole
    }
    // Filter the facility's users array to include only those with a matching responsableType
    let filteredUsers = facility.users.filter(condition)

    // Pagination logic
    const startIndex = (page - 1) * limit
    const endIndex = page * limit
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex)
    const totalPages = Math.ceil(filteredUsers.length / limit)

    // If the user search is successful, send a 200 response with a JSON body containing the found users and pagination metadata
    res.status(200).json({
      data: paginatedUsers,
      totalUsers: filteredUsers.length,
      totalPages: totalPages,
      currentPage: page,
    })
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
/**
 * Get all users by pagination
 * @author Aziz guennichi
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {Object} - Express response object
 * @throws {Error}  Handles any error occurred during execution.
 */
exports.getUsers = async (req, res) => {
  // Extract the page and size from the request parameters
  const page = parseInt(req.query.page)
  const size = parseInt(req.query.size)
  // Extract the enterpriseId from the request parameters
  const { facilityId } = req.params

  try {
    if (size === 0) {
      // If the size is 0, return an empty array
      res.status(200).json([])
    }
    const users = await User.find({ facility: facilityId })
      .skip(page * size) // skip the page * size
      .limit(size) // limit the size
    // If the user search is successful, send a 200 response with a JSON body containing the found users

    res.status(200).json(users)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

exports.getStudentsWithoutClasse = async (req, res) => {
  // get the users have status enAttente

  const facilityId = req.params.facilityId
  const role = "student" // Assuming the role value is passed in the query parameter

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(facilityId).populate("users")
    // console.log(enterprise);
    if (!facility || !facility.users) {
      // if enterprise or users not found
      return res.status(404).json({ message: "Facility or users not found" })
    }
    // Filter the enterprise's users array to include only those with a matching role
    const data = facility.users.filter((user) => {
      if (user.role === role && !user.classe) {
        // Test the user's role against the regular expression, returning true if it matches
        return true
      }
      // If the user has no role or etat, exclude them from the results
      return false
    })
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res.status(200).json(data)
  } catch (error) {
    // If an error occurs, send a 500 response with a JSON body containing a message and the error information
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}
exports.getStudentsByResponsableId = async (req, res) => {
  const { responsableId } = req.params
  try {
    const users = await User.find({ responsable: responsableId }).populate({
      path: "classe",
      populate: [{ path: "level" }],
    })
    res.status(200).json(users)
  } catch (error) {
    console.log(error)
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}
exports.getStudentsByResponsableId2 = async (req, res) => {
  const { responsableId } = req.params
  try {
    const users = await User.find({ responsable: responsableId })
    res.status(200).json(users)
  } catch (error) {
    console.log(error)
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}


exports.getUsersByClasseId = async (req, res) => {
  // get the users have status enAttente

  const facilityId = req.params.facilityId
  const classeId = req.params.classeId
  const role = "student" // Assuming the role value is passed in the query parameter

  try {
    // Use the Enterprise model to find an enterprise by ID and populate its user data
    const facility = await Facility.findById(facilityId).populate("users")
    const classe = await ClassFaculty.findById(classeId)
    if (!classe) {
      return res.status(404).json({ message: "Classe not found" })
    }
    // console.log(enterprise);
    if (!facility || !facility.users) {
      // if enterprise or users not found
      return res.status(404).json({ message: "Facility or users not found" })
    }
    // Filter the enterprise's users array to include only those with a matching role
    const studentsWithoutClasse = facility.users.filter((user) => {
      if (user.role === role && !user.classe) {
        // Test the user's role against the regular expression, returning true if it matches
        return true
      }
      // If the user has no role or etat, exclude them from the results
      return false
    })
    const studentsInClasse = facility.users.filter((user) => {
      if (
        user.role === role &&
        user.classe &&
        user.classe.toString() === classe._id.toString()
      ) {
        return true
      }
      // If the user has no role or etat, exclude them from the results
      return false
    })
    // If the user search is successful, send a 200 response with a JSON body containing the found users
    res
      .status(200)
      .json({
        studentsWithoutClasse: studentsWithoutClasse,
        studentInSpecificClasse: studentsInClasse,
      })
  } catch (error) {
    console.log(error)
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message })
  }
}

/**
 * Get students with and without responsable assigned
 * @author Med Aziz Guennichi
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Object} - JSON response object
 */
exports.getStudentsWithResponsableAndWithout = async (req, res) => {
  const { facilityId } = req.params
  try {
    // Get facility and populate user data
    const facility = await Facility.findById(facilityId).populate([
      {
        path: "users",
        populate: [
          { path: "responsable" },
          {
            path: "classe",
            populate: [{ path: "parcour" }, { path: "periode" }],
          },
          {
            path: "classes",
            populate: [{ path: "periode" }],
          },
        ],
      },
    ])

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }

    // Filter users to only students
    const students = facility.users.filter((user) => user.role === "student")

    // Filter students without responsable
    const studentsWithoutResponsable = students.filter(
      (user) => !user.responsable
    )

    // Filter students with responsable
    const studentsWithResponsable = students.filter((user) => user.responsable)

    // Filter students with parcour null
    const studentsWithoutParcour = students.filter(
      (user) => user.parcour === null
    )

    // Return filtered lists of students
    res.status(200).json({
      students: students,
      studentsWithoutResponsable: studentsWithoutResponsable,
      studentsWithResponsable: studentsWithResponsable,
      studentsWithoutParcour: studentsWithoutParcour,
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal server error" })
  }
}
exports.getStudentsWithResponsableAndWithoutPagination = async (req, res) => {
  const { facilityId } = req.params;
  const { page, limit } = req.pagination;
  const { search: searchQuery, responsableId, classeId, parcourId, status, dateDebut, dateFin } = req.query;

  try {
    // Récupérer la facility avec les utilisateurs et leurs relations
    const facility = await Facility.findById(facilityId).populate([
      {
        path: "users",
        populate: [
          { path: "responsable" },
          { path: "parcour" },
          {
            path: "classe",
            populate: [{ path: "periode" }],
          },
          { path: "classes" },
        ],
      },
    ]);

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // Traiter les dates de début et fin si fournies
    let startDate, endDate;
    if (dateDebut) {
      startDate = new Date(dateDebut);
      startDate.setHours(0, 0, 0, 0);
    }
    if (dateFin) {
      endDate = new Date(dateFin);
      endDate.setHours(23, 59, 59, 999);
    }

    // Fonction pour vérifier les filtres communs : role, recherche, status, dates
    const matchesCommonFilters = (user, { searchQuery, status, startDate, endDate }) => {
      if (user.role !== "student") return false;

      // Filtre recherche nom + email
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        if (
          !(
            searchRegex.test(fullName) ||
            searchRegex.test(reverseName) ||
            searchRegex.test(user.email)
          )
        ) {
          return false;
        }
      }

      // Filtre status
      if (status) {
        if (status === "active" && user.etat !== "active") return false;
        if (
          status !== "active" &&
          !(user.etat === "desactive" || user.etat === "enAttente")
        )
          return false;
      }

      // Filtre date de création
      if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);
        if (startDate && endDate) {
          if (!(userCreationDate >= startDate && userCreationDate <= endDate))
            return false;
        } else if (startDate) {
          if (!(userCreationDate >= startDate)) return false;
        } else if (endDate) {
          if (!(userCreationDate <= endDate)) return false;
        }
      }

      return true;
    };

    const filters = { searchQuery, status, startDate, endDate };

    // Conditions spécifiques combinées avec les filtres communs

    // Condition pour tous les étudiants (avec ou sans responsable)
    const condition = (user) => {
      if (!matchesCommonFilters(user, filters)) return false;
      if (classeId && (!user.classe || user.classe._id != classeId)) return false;
      return true;
    };

    // Condition pour étudiants avec responsable (filtrer aussi par responsableId)
    const conditionResponsable = (user) => {
      if (!matchesCommonFilters(user, filters)) return false;
      if (classeId && (!user.classe || user.classe._id != classeId)) return false;
      if (responsableId && (!user.responsable || user.responsable._id != responsableId))
        return false;
      return true;
    };

    // Condition pour étudiants sans classe mais avec filtrage par parcourId
    const conditionWithoutClasse = (user) => {
      if (!matchesCommonFilters(user, filters)) return false;
      if (user.classe) return false; // Doit ne pas avoir de classe
      if (parcourId && (!user.parcour || user.parcour._id != parcourId)) return false;
      return true;
    };

    // Récupérer la liste des étudiants selon les conditions
    const students = facility.users.filter(condition);
    const studentsWithResponsable = facility.users.filter(conditionResponsable);
    const studentsWithoutResponsable = students.filter(user => !user.responsable);
    const studentsWithoutParcour = facility.users.filter(conditionWithoutClasse);

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedFilteredStudents = students.slice(startIndex, endIndex);
    const paginatedStudentsWithoutResponsable = studentsWithoutResponsable.slice(startIndex, endIndex);
    const paginatedStudentsWithResponsable = studentsWithResponsable.slice(startIndex, endIndex);
    const paginatedStudentsWithoutParcour = studentsWithoutParcour.slice(startIndex, endIndex);

    // Réponse JSON
    res.status(200).json({
      students: {
        data: paginatedFilteredStudents,
        totalPages: Math.ceil(students.length / limit),
        currentPage: page,
      },
      studentsWithoutResponsable: {
        data: paginatedStudentsWithoutResponsable,
        totalPages: Math.ceil(studentsWithoutResponsable.length / limit),
        currentPage: page,
      },
      studentsWithResponsable: {
        data: paginatedStudentsWithResponsable,
        totalPages: Math.ceil(studentsWithResponsable.length / limit),
        currentPage: page,
      },
      studentsWithoutParcour: {
        data: paginatedStudentsWithoutParcour,
        totalPages: Math.ceil(studentsWithoutParcour.length / limit),
        currentPage: page,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/* exports.getStudentsWithResponsableAndWithoutPagination = async (req, res) => {
  const { facilityId } = req.params
  const { page, limit } = req.pagination
  const { search: searchQuery, responsableId, classeId, parcourId, status,dateDebut, dateFin } = req.query

  try {
    // Get facility and populate user data, including parcour and periode from classe
    const facility = await Facility.findById(facilityId).populate([
      {
        path: "users",
        populate: [
          { path: "responsable" },
          { path: "parcour" },
          {
            path: "classe",
            populate: [{ path: "periode" }],
          },
          {
            path: "classes",
          },
        ],
      },
    ])

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" })
    }
 // Process date range parameters
 let startDate, endDate;
 if (dateDebut) {
   startDate = new Date(dateDebut);
   startDate.setHours(0, 0, 0, 0); // Start of the day
 }
 if (dateFin) {
   endDate = new Date(dateFin);
   endDate.setHours(23, 59, 59, 999); // End of the day
 }
    const condition = (user) => {
      let matchesRole = user.role && user.role === "student"
      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      if (classeId) {
        matchesRole = matchesRole && user.classe && user.classe._id == classeId
      }
       // Hiring date range filter
       if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }
      return matchesRole
    }

    // Filter users to only students and first name last name email
    const students = facility.users.filter(condition)
    const conditionResponsable = (user) => {
      // console.log(responsableId)
      // console.log(user.responsable._id)
      let matchesRole = user.role && user.role === "student"
      // Check for `name` criteria if `name` is provided
      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      if (classeId) {
        matchesRole = matchesRole && user.classe && user.classe._id == classeId
      }
      if (responsableId) {
        matchesRole =
          matchesRole &&
          user.responsable &&
          user.responsable._id == responsableId
      }
       // Hiring date range filter
       if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }
      return matchesRole
    }

    // Filter students without responsable
    const studentsWithoutResponsable = students.filter(
      (user) => !user.responsable
    )

    // Filter students with responsable
    const studentsWithResponsable = students.filter(conditionResponsable)

    const conditionwithoutclasse = (user) => {
      let matchesRole = user.role && user.role === "student" && !user.classe
      // Check for `name` criteria if `name` is provided
      // Nouveau : Filtre combiné nom + email (searchQuery)
      if (searchQuery) {
        const searchRegex = new RegExp(`^.*${searchQuery}.*$`, "i");
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const reverseName = `${user.lastName} ${user.firstName}`.toLowerCase();

        matchesRole = matchesRole && (
          searchRegex.test(fullName) ||
          searchRegex.test(reverseName) ||
          searchRegex.test(user.email)
        );
      }
      // Status filter - mapping between API filter and database values
      if (status) {
        if (status === "active") {
          matchesRole = matchesRole && (user.etat === "active");
        } else {
          // "Inactif" includes both "desactive" and "enAttente" states
          matchesRole = matchesRole && (user.etat === "desactive" || user.etat === "enAttente");
        }
      }
      if (parcourId) {
        matchesRole =
          matchesRole && user.parcour && user.parcour._id == parcourId
      }
       // Hiring date range filter
       if (startDate || endDate) {
        const userCreationDate = new Date(user.createdAt);

        if (startDate && endDate) {
          // Both dates provided - check if creation date is within range
          matchesRole = matchesRole && (userCreationDate >= startDate && userCreationDate <= endDate);
        } else if (startDate) {
          // Only start date provided - check if creation date is after start date
          matchesRole = matchesRole && (userCreationDate >= startDate);
        } else if (endDate) {
          // Only end date provided - check if creation date is before end date
          matchesRole = matchesRole && (userCreationDate <= endDate);
        }
      }
      return matchesRole
    }
    // Filter students with parcour null
    const studentsWithoutParcour = students.filter(conditionwithoutclasse)

    // Pagination logic
    const startIndex = (page - 1) * limit
    const endIndex = page * limit

    const paginatedFilteredStudents = students.slice(startIndex, endIndex)
    const paginatedStudentsWithoutResponsable =
      studentsWithoutResponsable.slice(startIndex, endIndex)
    const paginatedStudentsWithResponsable = studentsWithResponsable.slice(
      startIndex,
      endIndex
    )
    const paginatedStudentsWithoutParcour = studentsWithoutParcour.slice(
      startIndex,
      endIndex
    )

    // Return paginated lists of students
    res.status(200).json({
      students: {
        data: paginatedFilteredStudents,
        totalPages: Math.ceil(students.length / limit),
        currentPage: page,
      },
      studentsWithoutResponsable: {
        data: paginatedStudentsWithoutResponsable,
        totalPages: Math.ceil(studentsWithoutResponsable.length / limit),
        currentPage: page,
      },
      studentsWithResponsable: {
        data: paginatedStudentsWithResponsable,
        totalPages: Math.ceil(studentsWithResponsable.length / limit),
        currentPage: page,
      },
      studentsWithoutParcour: {
        data: paginatedStudentsWithoutParcour,
        totalPages: Math.ceil(studentsWithoutParcour.length / limit),
        currentPage: page,
      },
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal server error" })
  }
}
 */