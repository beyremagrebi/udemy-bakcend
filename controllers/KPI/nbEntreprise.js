const Entreprise = require("../../models/Enterprise");

exports.getEntreprisesCount = async (req, res) => {
    try {
        const countEntreprises = await Entreprise.countDocuments();
        if (countEntreprises === 0) {
            return res.status(200).send({ message: "No Entreprise found" });
        }
        res.status(200).send({ countEntreprises: countEntreprises });
    } catch (err) {
        res.status(500).send({message : err.message});
    }
}