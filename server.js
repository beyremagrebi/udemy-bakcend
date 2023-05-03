const express = require('express');
require('dotenv').config();
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const app = express();

const Entreprise = require('./models/enterprise');

app.use(bodyParser.json());
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    next();
});

app.get("/get-entreprises", async (req, res, next) => {
    console.log("GET request get-entreprises list");

    try {
        const entreprises = await Entreprise.find();
        res.status(200).json(entreprises);
    } catch (error) {
        res.status(500).json({
            "message": error.message
        });
    }
});

app.post("/add-entreprise", async (req, res, next) => {
    const { name, email, phone, description, address } = req.body;
    try {
        const newEntre = new Entreprise({name, email, phone, description, address});
        await newEntre.save();
        res.status(201).json({
            "message": "new entreprise added succussfully...",
        });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            "message": error.message
        });
    }

    next();
});


const PORT = process.env.PORT;

mongoose.connect(process.env.DATA_BASE_URL).then(() => {
    console.log("connection with database success...");
    app.listen(PORT, () => console.log(`the application is running at port ${PORT}`));
}).catch((error) => {
    console.log("error");
});