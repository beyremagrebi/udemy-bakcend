const mongoose = require('mongoose');
const User = require('../../models/User');  
const Facility = require('../../models/Facility');

exports.getUsersFromOwnedFacilities = async (req, res) => {
    try {
      // Extract the current user's ID
      const userId = req.user._id;
  
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
  
      // Find the current user and populate the 'ownedFacilities' with the users
      const currentUser = await User.findById(userId)
        .populate({
          path: 'ownedFacilities',
          select: 'users',  // Select to fetch users array
          populate: {
            path: 'users',
            select: 'firstName lastName imageUrl role',  // Fetch necessary fields
            match: { role: { $in: ['admin', 'editor'] } }  // Match users with roles 'admin' or 'editor'
          }
        });
  
      if (!currentUser || !currentUser.ownedFacilities) {
        return res.status(404).json({ message: "No owned facilities found for this user." });
      }
  
      // Map through each facility to extract users
      const usersFromOwnedFacilities = currentUser.ownedFacilities.map(facility => facility.users).flat();
  
      // Respond with the filtered users from all owned facilities
      res.status(200).json(usersFromOwnedFacilities);
    } catch (error) {
      // If an error occurs, send a 500 response with a JSON body containing a message and the error information
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  };