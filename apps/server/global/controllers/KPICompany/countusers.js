const User = require("../../models/User");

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
                    match: { role: 'utilisateur' }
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


        let editorCount = 0;
        currentUser.ownedFacilities.forEach(facility => {
            editorCount += facility.users.length;
        });

        res.status(200).send({ editorCount: editorCount });
    } catch (err) {
        console.error("Error counting Editor in owned facilities: ", err);
        res.status(500).send("Internal Server Error");
    }
};

exports.countAllUsersByRole = async (req, res) => {
    const { facilityId } = req.query;

    try {
        const currentUser = await User.findById(req.user._id)
            .populate({
                path: 'ownedFacilities',
                select: 'users',
                populate: {
                    path: 'users',
                    select: 'role'
                }
            });

        if (!currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Si aucune facility n'est associée
        if (!currentUser.ownedFacilities || currentUser.ownedFacilities.length === 0) {
            return res.status(200).json({
                student: 0,
                instructor: 0,
                admin: 0,
            });
        }

        const roleCounts = {
            student: 0,
            instructor: 0,
            admin: 0,
        };

        // Si un facilityId est fourni, ne compter que pour cette facility
        const facilitiesToCheck = facilityId
            ? currentUser.ownedFacilities.filter(fac => {
                return String(fac._id) === String(facilityId);
            })
            : currentUser.ownedFacilities;
        if (facilitiesToCheck.length === 0) {
            return res.status(404).json({ message: "Facility not found or not owned by user" });
        }
        facilitiesToCheck.forEach(facility => {
            facility.users?.forEach(user => {
                if (user.role === 'student') roleCounts.student++;
                else if (user.role === 'instructor') roleCounts.instructor++;
                else if (user.role === 'utilisateur' || user.role === 'admin') roleCounts.admin++; // support both if needed
            });
        });

        return res.status(200).json(roleCounts);
    } catch (err) {
        console.error("Error counting users by role: ", err);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
