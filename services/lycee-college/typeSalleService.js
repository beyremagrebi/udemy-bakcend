const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class TypeSalleService {
    constructor(typeSalleModel, scholariteConfigModel, scholariteType) {
        this.typeSalleModel = typeSalleModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }

    async createTypeSalle(req, res) {
        const typeSalles = req.body;
        try {
            const user = req.user;
            let scholarityConfigId;

            if (user) {
                // todo check for the role
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                //check if req.body is an array and not empty
                if (!Array.isArray(typeSalles) || typeSalles.length === 0) {
                    return res.status(400).json({ message: 'Veuillez insérer au moins un type de salle' });
                }

                const otherTypeSallesNames = (await this.typeSalleModel.find({ scholarityConfigId })).map((typeSalle) => typeSalle.name);

                const typeSallesToInsert = [];
                for (const typeSalle of typeSalles) {
                    const isDublicated = comparerSansEspacesEtCases(typeSalle.name, otherTypeSallesNames)
                    if (isDublicated) return res.status(400).json({ message: `Le nom de type de salle "${typeSalle.name}" existe dejà, merci de saisir un autre nom !` });

                    const newTypeSalle = new this.typeSalleModel({
                        name: typeSalle.name,
                        scholarityConfigId: scholarityConfigId,
                    });

                    typeSallesToInsert.push(newTypeSalle);

                }
                // Insert typeSalles into the database
                const savedTypeSalles = await this.typeSalleModel.insertMany(typeSallesToInsert);
                //find the scholarityConfig
                const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
                //update the scholarityConfig
                config.typeSalles.push(...savedTypeSalles.map((typeSalle) => typeSalle._id));
                await config.save();
                return res.status(200).json({ message: 'Types ajoutés avec succès', savedTypeSalles });

            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }

        } catch (error) {
            res.status(500).json(error.message);
        }
    }
    async getOneTypeSalle(req, res) {
        const { typeSalleId } = req.params;
        try {
            // Retrieve the typeSalle with the specified ID
            const typeSalle = await this.typeSalleModel.findById(typeSalleId);
            if (!typeSalle) return res.status(404).json({ message: 'TypeSalle non trouvé' });
            // Return the typeSalle as a JSON response with a status code of 200
            res.status(200).json(typeSalle);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllTypeSalle(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            // Retrieve all typeSalles with the specified facility ID
            const typeSalles = await this.typeSalleModel.find({ scholarityConfigId }).populate("salles");

            // Return the typeSalles as a JSON response with a status code of 200
            res.status(200).json(typeSalles);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllTypeSallePagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination;

        try {
            // Query typeSalles with pagination and populate salles
            const typeSalles = await this.typeSalleModel.find({ scholarityConfigId })
                .populate('salles')
                .skip((page - 1) * limit)
                .limit(limit);

            // Get total count for pagination info
            const totalTypeSalles = await this.typeSalleModel.countDocuments({ scholarityConfigId });

            res.status(200).json({
                data: typeSalles,
                totalPages: Math.ceil(totalTypeSalles / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async updateTypeSalle(req, res) {
        const { id } = req.params;

        try {
            // Check if the name is empty
            if (req.body.name === "") {
                return res.status(400).json({ message: "Name is required" });
            }
            const typeSalle = await this.typeSalleModel.findById(id);
            if (!typeSalle) {
                return res.status(404).json({ message: "Type not found" });
            }
            //if the typeSalle scholarityConfigId is not present in one of the user.ownedfacilities return an error
            const config = await this.scholariteConfigModel.findById(typeSalle.scholarityConfigId);
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }
            // find the others typeSalles in the same config
            const otherTypeSalles = await this.typeSalleModel.find({ scholarityConfigId: typeSalle.scholarityConfigId });
            const isDublicateTypeSalleNames = comparerSansEspacesEtCases(req.body.name, otherTypeSalles.map((d) => {
                if (d._id.toString() !== id) {
                    return d.name;
                }
            }))
            // if the name already exists, return an error
            if (isDublicateTypeSalleNames) {
                return res.status(400).json({ message: `Le nom du typeSalle "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            }
            // update the name
            typeSalle.name = req.body.name;
            await typeSalle.save();

            // Return the updated domain object
            return res.status(200).json(typeSalle);
        } catch (error) {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteTypeSalle(req, res) {
        // Extracting the typeSalleId from request parameters
        const { id } = req.params;

        try {      // Finding the typeSalle by its ID
            const typeSalle = await this.typeSalleModel.findById(id);

            // If typeSalle is not found, return a 404 response
            if (!typeSalle) {
                return res.status(404).json({ message: "TypeSalle not found" });
            }

            // Deleting the typeSalle
            await typeSalle.deleteOne();

            // Finding the associated UniversityScholarityConfig by its ID
            const config = await this.scholariteConfigModel.findById(typeSalle.scholarityConfigId);

            // If config is not found, return a 404 response
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }

            // Removing the typeSalle from the config's list of typeSalles
            config.typeSalles.pull(typeSalle._id);

            // Saving the updated config
            await config.save();

            // Returning a 200 success response
            res.status(200).json({ message: "TypeSalle deleted successfully" });
        } catch (error) {
            // Returning a 500 internal server error response
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
}

module.exports = TypeSalleService;