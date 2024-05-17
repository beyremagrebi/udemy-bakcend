
const axios = require("axios");
const Entreprise = require("../../models/Enterprise")

exports.getEntreprisesContacterCountPerCommercial = async (req, res) => {
    try {
        // Assuming req.query.email contains the email of the commercial
        const responsableid = req.query.id;

        // Fetch the list of commercial emails
        const responseCommercial = await axios.get("http://localhost:4001/get-user-commercial?role=commercial");
        const responsablesId = responseCommercial.data.map((responsable) => responsable._id);

        // Check if the provided email exists in the list of commercial emails
        if (!responsablesId.includes(responsableid)) {
            return res.status(400).send({ message: "Commercial email not found" });
        }

        const countEntreprisesContactesParCommercial = await Entreprise.countDocuments({ addedBy : responsableid });

        res.status(200).send({ countEntreprisesContactesParCommercial: countEntreprisesContactesParCommercial });

    } catch (err) {
        res.status(500).send({ message: "Internal Server Error" });
    }
}