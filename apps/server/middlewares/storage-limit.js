const { updateEnterprise } = require("../utils/fileManager");


exports.uploadPreEnterprise = async  (req, res , next) => {
  try {
 const response =  await updateEnterprise(req,res ) ;
 if(!response){
  next()
 }
  } catch (err) {
    console.error("Failed to update enterprise before upload:", err);
   
}
};
