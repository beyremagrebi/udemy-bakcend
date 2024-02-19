const Event = require('../../models/Event/Event');
const jwt = require('jsonwebtoken');

const getAllEvents = async(req, res) => {
    try{
        const events = await Event.find();
        if(!events) return res.status(404).json({message: "No events for now !"})
        return res.status(200).json({Events: events})
    }catch(err){
        return res.status(500).json({error: err.message})
    }
}

const getEventById = async(req, res) => {
    try{
        const event = await Event.findById(req.params.id);
        if(!event) return res.status(404).json({message: "Event was not found"});
        return res.status(200).json({ev: event})
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

const addEvent = async(req, res) => {
    try{
        const event = await Event.create(req.body);
        return res.status(201).json({eventCreated: event});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

const updateEvent = async(req, res) => {
    try{
        const event = await Event.findById({_id: req.params.id});
        if(!event){
            return res.status(404).json({message: "Event was not found"});
        }
        await event.updateOne(req.body)
        return res.status(203).json({message: "Event updated successfully"});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}
const deleteEvent = async(req, res) => {
    try{
        const event = await Event.findById({_id: req.params.id});
        if(!event){
            return res.status(404).json({message: "Event was not found"});
        }
        await event.deleteOne();
        return res.status(200).json({message: "Event removed successfully"});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

module.exports = { getAllEvents, getEventById, addEvent, updateEvent, deleteEvent };

