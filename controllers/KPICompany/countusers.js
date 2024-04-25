const User = require("../../models/User");
const Enterprise = require("../../models/Enterprise");
const Facility = require("../../models/Facility");
// Helper function to count users by role for a specific enterprise


exports.countStudent = async (req, res) => {
    try {
       
        const currentUser = await User.findById(req.user._id)
            .populate({
                path: 'ownedFacilities',
                select: 'users',  
                populate: {
                    path: 'users',
                    match: { role: 'student' }  
                }
            })
            .exec();

        if (!currentUser) {
            return res.status(404).send("User not found");
        }

        
        if (!currentUser.ownedFacilities || currentUser.ownedFacilities.length === 0) {
            return res.status(404).send("No facilities owned by this user.");
        }

       
        let studentCount = 0;
        currentUser.ownedFacilities.forEach(facility => {
            studentCount += facility.users.length;
        });

        res.status(200).send({ studentCount: studentCount });
    } catch (err) {
        console.error("Error counting Instructor in owned facilities: ", err);
        res.status(500).send("Internal Server Error");
    }
};
exports.countInstructor = async (req, res) => {
    try {
       
        const currentUser = await User.findById(req.user._id)
            .populate({
                path: 'ownedFacilities',
                select: 'users',  
                populate: {
                    path: 'users',
                    match: { role: 'instructor' }  
                }
            })
            .exec();

        if (!currentUser) {
            return res.status(404).send("User not found");
        }

        
        if (!currentUser.ownedFacilities || currentUser.ownedFacilities.length === 0) {
            return res.status(404).send("No facilities owned by this user.");
        }

       
        let instructorCount = 0;
        currentUser.ownedFacilities.forEach(facility => {
            instructorCount += facility.users.length;
        });

        res.status(200).send({ instructorCount: instructorCount });
    } catch (err) {
        console.error("Error counting Instructor in owned facilities: ", err);
        res.status(500).send("Internal Server Error");
    }
};

exports.countAdmin = async (req, res) => {
    try {
       
        const currentUser = await User.findById(req.user._id)
            .populate({
                path: 'ownedFacilities',
                select: 'users',  
                populate: {
                    path: 'users',
                    match: { role: 'admin' }  
                }
            })
            .exec();

        if (!currentUser) {
            return res.status(404).send("User not found");
        }

        
        if (!currentUser.ownedFacilities || currentUser.ownedFacilities.length === 0) {
            return res.status(404).send("No facilities owned by this user.");
        }

       
        let adminCount = 0;
        currentUser.ownedFacilities.forEach(facility => {
            adminCount += facility.users.length;
        });

        res.status(200).send({ adminCount: adminCount });
    } catch (err) {
        console.error("Error counting Admin in owned facilities: ", err);
        res.status(500).send("Internal Server Error");
    }  
};

exports.countEditor = async (req, res) => {
    try {
       
        const currentUser = await User.findById(req.user._id)
            .populate({
                path: 'ownedFacilities',
                select: 'users',  
                populate: {
                    path: 'users',
                    match: { role: 'editor' }  
                }
            })
            .exec();

        if (!currentUser) {
            return res.status(404).send("User not found");
        }

        
        if (!currentUser.ownedFacilities || currentUser.ownedFacilities.length === 0) {
            return res.status(404).send("No facilities owned by this user.");
        }

       
        let editorCount  = 0;
        currentUser.ownedFacilities.forEach(facility => {
            editorCount  += facility.users.length;
        });

        res.status(200).send({ editorCount : editorCount  });
    } catch (err) {
        console.error("Error counting Editor in owned facilities: ", err);
        res.status(500).send("Internal Server Error");
    }
};