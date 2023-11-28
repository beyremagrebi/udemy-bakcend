const Domaine = require("../../../models/Domaine");
const Facility = require("../../../models/Facility");
const { generateUniqueCode } = require("../resourseHelp");


/**
 * Create domaines
 * @author Med Aziz Guennichi
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @param {Function} next - The next middleware function
 */
const createDomaine = async (req, res, next) => {
    const domaines = req.body;
    try {
        const user = req.user;
        let facilityId;
         // Check if user is a company admin
        if (user.role === "company-admin") {
            if (!req.query.facilityId) {
                return res.status(400).json({ message: "FacilityId is required" });
            }

            const ownedFacilities = user.ownedFacilities;
            facilityId = req.query.facilityId;
             // Check if facilityId matches any of the user's owned facilities
            const isFacilityOwned = ownedFacilities.some(
                (facility) => facility._id.toString() === facilityId
            );

            if (!isFacilityOwned) {
                return res
                    .status(400)
                    .json({ message: "facilityId does not match any of the user's facilities" });
            }
        } else {
            facilityId = user.facility;
        }
        // Find facility by facilityId
        const facility = await Facility.findById(facilityId);

        if (!facility) {
            return res.status(404).json({ message: "facility not found" });
        }

        // Fetch existing domain codes and names for the facility
        const existingDomainCodes = new Set(
            (await Domaine.find({ facilityId })).map((domaine) => domaine.code)
        );
        const existingDomainName = new Set(
            (await Domaine.find({ facilityId })).map((domaine) => domaine.name)
        );

        const domainesToInsert = [];
        for (const domaine of domaines) {
            let code = generateUniqueCode();

            // Ensure the generated code is unique within the facility
            while (existingDomainCodes.has(code)) {
                code = generateUniqueCode();
            }
            while(existingDomainName.has(domaine.name)){
                return res.status(400).json({ message: `Le nom du domaine existant :${domaine.name}, merci de saisir un autre nom !` });
            }

            const newDomaine = new Domaine({
                name: domaine.name,
                code: code,
                facilityId,
            });

            domainesToInsert.push(newDomaine);
            existingDomainCodes.add(code);
            existingDomainName.add(domaine.name);
        }
        // Insert domaines into the database
        const savedDomaines = await Domaine.insertMany(domainesToInsert);
        // Add saved domaines to facility's domaines array
        facility.domaines.push(...savedDomaines.map((domaine) => domaine._id));
        // Save facility changes
        await facility.save();

        res.status(200).json({ message: "Domaines created successfully", savedDomaines });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = createDomaine;
