const Event = require('../../models/Event/Event');
const User = require('../../models/User');

//----------------------------------------------------------------------------------------------------------------------------------GET /api/events/
/**
* @author Ala Kaddechi
* Get All Events documents
* This function allows getting all Events stored in DB with the provided details like 
* name, description, image, etc...
* This endpoint gets an Event by ID from the database. It supports populating the Events's organizer(User),
* It handles all the steps needed for getting Events :
* - Fetching API for existing Events in DB
* - API response
* @param { Object } req - Express request object
* @param { Object } res - Express response object 
*/
const getAllEvents = async(req, res) => {
    try{
        const events = await Event.find().populate('organizer');
        res.status(200).json({Events: events})
    }catch(err){
        res.status(500).json({error: err.message})
    }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/events/event/:id
/**
 * Get details of a single Event.
 * This endpoint gets an Event by ID from the database. It supports populating the Events's organizer(User),
 * @author Ala Kaddechi
 * @param { Object } req - The request object.
 * @param { Object } res - The response object.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const getEventById = async(req, res) => {
    try{
        const event = await Event.findById(req.params.id).populate('organizer');
        if(!event) {
            return res.status(404).json({message: "Event was not found"});
        }
        return res.status(200).json({ev: event})
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

//----------------------------------------------------------------------------------------------------------------------------------POST /api/events/create/
/**
* @author Ala Kaddechi
* Add new Event to the system
* This function allows creating a new Event with the provided details like 
* name, description, image, etc...
* 
* It handles all the steps needed for complete Event creation:
* - Input validation
* - Image upload 
* - Setting role based fields
* - Saving Event document
* - Updating related collections 
* - API response
* @param {Object} req - Express request object
* @param {Object} res - Express response object 
*/
const addEvent = async(req, res) => {
    try{
        const user  = req.user; 
        const userId = user._id;
        
        // Formatting Start Date / Hour
        const startingDate = new Date(req.body.startingDate);
        const yearMonthDay = startingDate.toISOString().split('T')[0];
        const hoursMinutes = startingDate.toISOString().split('T')[1].slice(0, 5);

        // Formatting End Date / Hour
        const endingDate = new Date(req.body.endingDate);
        const endingYearMonthDay = endingDate.toISOString().split('T')[0];
        const endingHoursMinutes = endingDate.toISOString().split('T')[1].slice(0, 5);

        const createdEvent = await Event.create({
            ...req.body,
            organizer: userId,
            image: req.file.filename,
            startingDate: yearMonthDay,
            startingHour: hoursMinutes,
            endingDate: endingYearMonthDay,
            endindHour: endingHoursMinutes
        },);
        const usr = await User.findById(userId);
        usr.events.push(createdEvent._id);
        await usr.save();
        res.status(201).send(createdEvent);
    }catch(err){
        res.status(500).json({error: err.message});
    }
}

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/events/update/:id
/**
 * Update Event Document in Events collection
 * @author Ala Kaddechi 
 * @param {Object} req - The request object.
 * @param { Object } res - The response object.
 * @param { Function } next - The next middleware function.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const updateEvent = async(req, res) => {
    try{
        
        const event = await Event.findByIdAndUpdate({_id: req.params.id}, {...req.body, image: req.file.filename } );
        if(!event) {
            return res.status(404).json({message: "Event was not found"});
        }
        return res.status(201).json({message: "Event updated successfully"});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/events/update/:id
/**
 * Update an Event status for the KanBan view
 * @author Jamel Bouassida 
 */
const updateStatus = async(req, res) => {
    try{
        const event = await Event.findByIdAndUpdate({_id: req.params.id}, { statut: req.body.statut } );
        if(!event) {
            return res.status(404).json({message: "Event was not found"});
        }
        return res.status(201).json({message: "Event status updated successfully"});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/events/delete/:id
/**
 * Delete Event
 * @author Ala Kaddechi 
 * @param { Object } req - The request object.
 * @param { Object } res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const deleteEvent = async(req, res) => {
    try{
        const event = await Event.findById({_id: req.params.id});
        if(!event) {
            return res.status(404).json({message: "Event was not found"});
        }
        await event.deleteOne();
        return res.status(200).json({message: "Event removed successfully"});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/events/category/:categoryName
/**
 * Get one Event by Catgeory Name
 * @author Ala Kaddechi 
 * @param { Object } req - The request object.
 * @param { Object } res - The response object.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const getEventByCatgory = async(req, res) => {
    try{
        const cat = req.params.categ;
        let events = await Event.find({ category : cat });
        if(Object.values(events).length === 0) {
           return res.status(404).send(`No such ${cat} events`);
        }
        return res.status(200).json({Events: events});
    }catch(err){
        return res.status(500).json({error: err.message});
    }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/events/past-events/
/**
 * Get Past Event
 * @author Ala Kaddechi 
 * @param { Object } req - The request object.
 * @param { Object } res - The response object.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const getPastEvents = async(req, res) => {
    try{
        const currentDate = new Date().toISOString().split('T')[0];
        const oldEvents = await Event.find({startingDate: { $lt: currentDate} });
        res.status(200).json({old: oldEvents})
    }catch(err){
        res.status(500).json({ message: err.message })
    }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/events/upcoming-events/
/**
 * Get Up Coming Event
 * @author Ala Kaddechi 
 * @param { Object } req - The request object.
 * @param { Object } res - The response object.
 * @returns { Object } - Express response object
 * @throws { Error }  Handles any error occurred during execution.
 */
const getUpCommingEvents = async(req, res) => { 
    try{
        const currentDate = new Date().toISOString().split('T')[0];
        const newEvents = await Event.find({startingDate: { $gt: currentDate} });
        res.status(200).json({new: newEvents})
    }catch(err){
        res.status(500).json({ error: err.message});
    }
}

module.exports = { getAllEvents, getEventById, addEvent, updateEvent, updateStatus, deleteEvent, getEventByCatgory, getPastEvents, getUpCommingEvents};

