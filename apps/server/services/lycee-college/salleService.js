const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class SalleService {
    constructor(salleModel, scholariteConfigModel, typeSalleModel, blocModel, scholariteType,SubjectTypeModel) {
        this.salleModel = salleModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.typeSalleModel = typeSalleModel;
        this.blocModel = blocModel;
        this.scholariteType = scholariteType;
        this.SubjectTypeModel=SubjectTypeModel
    }
    async createSalle(req, res) {
        const salles = req.body;
        try {
            const user = req.user;
            let scholarityConfigId;

            if (user) { // todo check for the role
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                //check if req.body is an array and not empty
                if (!Array.isArray(salles) || salles.length === 0) {
                    return res.status(400).json({ message: 'Veuillez inserer une salle' });
                }
                const otherSallesNames = (await this.salleModel.find({ scholarityConfigId })).map((salle) => salle.name);

                const sallesToInsert = [];
                for (const salle of salles) {

                    // Check if typeSalle and bloc are provided
                    if (!salle.typeSalle) {
                        return res.status(400).json({ message: 'type de salle est obligatoire' });
                    }
                    // Check if typeSalle and bloc are provided
                    if (!salle.bloc) {
                        return res.status(400).json({ message: 'bloc est obligatoire' });
                    }
                    if (!salle.capacity) {
                        return res.status(400).json({ message: 'capacity est obligatoire' });
                    }

                    const isDublicated = comparerSansEspacesEtCases(salle.name, otherSallesNames)
                    if (isDublicated) return res.status(400).json({ message: `Le nom du salle "${salle.name}" existe dejà, merci de saisir un autre nom !` });

                    const newSalle = new this.salleModel({
                        name: salle.name,
                        typeSalle: salle.typeSalle,
                        bloc: salle.bloc,
                        capacity: salle.capacity,
                        scholarityConfigId: scholarityConfigId,
                    });

                    // Update the TypeSalle
                    await this.typeSalleModel.updateOne(
                        { _id: salle.typeSalle },
                        { $push: { salles: newSalle._id } }
                    );
                    // Update the Bloc
                    await this.blocModel.updateOne(
                        { _id: salle.bloc },
                        { $push: { salles: newSalle._id } }
                    );

                    sallesToInsert.push(newSalle);
                }
                // Insert salles into the database
                const savedSalles = await this.salleModel.insertMany(sallesToInsert);
                // find the scholarityConfig
                const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
                // update the scholarityConfig
                config.salles.push(...savedSalles.map((salle) => salle._id));
                await config.save();
                return res.status(200).json({ message: 'Salles ajoutés avec succès', savedSalles });

            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }

        } catch (error) {
            res.status(500).json(error.message);
        }
    }
    async getOneSalle(req, res) {
        const { salleId } = req.params;
        try {
            // Retrieve the salle with the specified ID
            const salle = await this.salleModel.findById(salleId);
            if (!salle) return res.status(404).json({ message: 'Salle non trouvé' });
            // Return the salle as a JSON response with a status code of 200
            res.status(200).json(salle);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllSalle(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            // Retrieve all salles with the specified facility ID
            const salles = await this.salleModel.find({ scholarityConfigId }).populate("bloc").populate("typeSalle");

            // Return the salles as a JSON response with a status code of 200
            res.status(200).json(salles);
        } catch (error) {
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllSallePagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination; // Destructure page and limit from req.pagination

        try {
            // Query salles with pagination and populate bloc and typeSalle
            const salles = await this.salleModel.find({ scholarityConfigId })
                .populate('bloc')
                .populate('typeSalle')
                .skip((page - 1) * limit)
                .limit(limit);

            // Get total count for pagination info
            const totalSalles = await this.salleModel.countDocuments({ scholarityConfigId });

            res.status(200).json({
                data: salles,
                totalPages: Math.ceil(totalSalles / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async updateSalle(req, res) {
        const { id } = req.params;

        try {
            // Check if the name is empty
            if (req.body.name === "") {
                return res.status(400).json({ message: "Name is required" });
            }
            if (req.body.capacity === "") {
                return res.status(400).json({ message: "capacity is required" });
            }
            const salle = await this.salleModel.findById(id);
            if (!salle) {
                return res.status(404).json({ message: "Salle not found" });
            }
            //if the salle scholarityConfigId is not present in one of the user.ownedfacilities return an error
            const config = await this.scholariteConfigModel.findById(salle.scholarityConfigId);
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }
            // find the others salles in the same config
            const otherSalles = await this.salleModel.find({ scholarityConfigId: salle.scholarityConfigId });
            const isDublicateSalleNames = comparerSansEspacesEtCases(req.body.name, otherSalles.map((d) => {
                if (d._id.toString() !== id) {
                    return d.name;
                }
            }))
            // if the name already exists, return an error
            if (isDublicateSalleNames) {
                return res.status(400).json({ message: `Le nom du salle "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            }
            // Fetching the old typeSalle and bloc related to the Salle
            const oldTypeSalle = await this.typeSalleModel.findById(salle.typeSalle);
            const oldBloc = await this.blocModel.findById(salle.bloc);

            // Checking if typeSalle and bloc are updated in the request body
            const isTypeSalleUpdated = req.body.typeSalle && req.body.typeSalle !== salle.typeSalle;
            const isBlocUpdated = req.body.bloc && req.body.bloc !== salle.bloc;

            // Variables to hold new typeSalle and bloc
            let newTypeSalle;
            let newBloc;

            // Handling typeSalle update
            if (isTypeSalleUpdated) {
                // Removing the Salle from the old typeSalle's list
                oldTypeSalle && oldTypeSalle.salles.pull(salle._id);

                // Finding the new typeSalle by id
                newTypeSalle = await this.typeSalleModel.findById(req.body.typeSalle);

                // If new typeSalle is not found, return a 404 response
                if (!newTypeSalle) {
                    return res.status(404).json({ message: "The new TypeSalle not found" });
                }

                // Adding the Salle to the new typeSalle's list
                newTypeSalle.salles.push(salle._id);

                // Saving changes to the old and new typeSalles
                salle.typeSalle = newTypeSalle._id;
            }

            // Handling bloc update
            if (isBlocUpdated) {
                // Removing the Salle from the old bloc's list
                oldBloc && oldBloc.salles.pull(salle._id);

                // Finding the new bloc by id
                newBloc = await this.blocModel.findById(req.body.bloc);

                // If new bloc is not found, return a 404 response
                if (!newBloc) {
                    return res.status(404).json({ message: "The new Bloc not found" });
                }

                // Adding the Salle to the new bloc's list
                newBloc.salles.push(salle._id);

                // Saving changes to the old and new blocs
                salle.bloc = newBloc._id;
            }
            // update the name
            salle.name = req.body.name;
            salle.capacity = req.body.capacity;
            await salle.save();

            // Return the updated domain object
            return res.status(200).json(salle);
        } catch (error) {

            res.status(500).json({ message: "Internal Server Error" });
        }
    }

    async deleteSalle(req, res) {
        // Extracting the salleId from request parameters
        const { id } = req.params;

        try {
            // Finding the salle by its ID
            const salle = await this.salleModel.findById(id);

            // If salle is not found, return a 404 response
            if (!salle) {
                return res.status(404).json({ message: "Salle not found" });
            }

            // Deleting the salle
            await salle.deleteOne();

            // Finding the associated UniversityScholarityConfig by its ID
            const config = await this.scholariteConfigModel.findById(salle.scholarityConfigId);

            // If config is not found, return a 404 response
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }

            // Removing the salle from the config's list of salles
            config.salles.pull(salle._id);

            // Saving the updated config
            await config.save();

            // Returning a 200 success response
            res.status(200).json({ message: "Salle deleted successfully" });
        } catch (error) {
            // Returning a 500 internal server error response
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async getSallesBySubjectType(req, res) {
        try {
          const { subjectTypeId } = req.params;
    
          // Find the subject type by ID and populate the salles with bloc information
          const subjectType = await SubjectTypeModel.findById(subjectTypeId).populate({
            path: 'salles',
            populate: {
              path: 'bloc',
            },
          });
    
    
          // If subject type not found, return 404 error
          if (!subjectType) {
            return res.status(404).json({ message: 'Subject type not found' });
          }
    
          // Return the salles associated with the subject type
          res.status(200).json(subjectType.salles);
        } catch (error) {
          // Return 500 error for internal server error
          res.status(500).json({ message: 'Internal server error' });
        }
      }
}

module.exports = SalleService;