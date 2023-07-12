
const yup = require('yup')
/**
 * @author djebby
 * @param {string} name
 * @param {string} serialNumber
 * @param {string} email
 * @param {string} phone
 */
module.exports.enterpriseValidator = (name, serialNumber, email, phone) => {
    if(name === undefined || (typeof name) !== 'string' || name.length < 2 || name.length > 30 ) {
        console.log("INVALIDATE_INPUT=========name========", name);
        return false;
    }

    if (serialNumber === undefined ||(typeof serialNumber) !== 'string' ||!(/^([a-zA-Z0-9/]{8,16})$/.test(serialNumber))) {
        console.log("INVALIDATE_INPUT==========serialNumber=======", serialNumber);
        return false;
      }

    if(email === undefined || (typeof email) !== 'string' || !(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,50}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(email))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    if(phone === undefined || (typeof phone) !== 'string' || !(/^[0-9]{8,16}$/.test(phone))) {
        console.log("INVALIDATE_INPUT========phone=========", phone);
        return false;
    }
   
    return true;
}
exports.userValidator = (newPassword) =>{
    if(newPassword === undefined || (typeof newPassword) !== 'string' || !(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\p{P}<>\u0022\u0027])[a-zA-Z\d\p{P}<>\u0022\u0027]{8,50}$/u.test(newPassword))) {
        console.log("INVALIDATE_INPUT========password=========", newPassword);
        return false;
    }
    return true
}

// a second validator to validate just and only the defined key-value pairs
// if for example the serialNumber key-value pair is undefined we dont try to validate it
module.exports.enterpriseValidateDefinedValues = ({name, serialNumber, email, phone}) => {
    if(name !== undefined && ((typeof name) !== 'string' || name.length < 2 || name.length > 30)) {
        console.log("INVALIDATE_INPUT=========name========", name);
        return false;
    }

    if(serialNumber !== undefined && ((typeof serialNumber) !== 'string' || !(/^([a-zA-Z0-9]{8,16}(\/)?)$/.test(serialNumber)))) {
        console.log("INVALIDATE_INPUT==========serialNumber=======", serialNumber);
        return false;
    }

    if(email !== undefined && ((typeof email) !== 'string' || !(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,50}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(email)))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    if(phone !== undefined && ((typeof phone) !== 'string' || !(/^[0-9]{8,16}$/.test(phone)))) {
        console.log("INVALIDATE_INPUT========phone=========", phone);
        return false;
    }

    return true;
}

module.exports.validateUserSchema = async(data) =>{
    const schemaValidation = yup.object().shape({
        firstName: yup
          .string()
          
          .required()
          .matches(/^[A-Za-z]+$/, "First name must contain alphabetic characters only")
          .min(2)
          .max(30),
        lastName: yup
          .string()
          .required()
          .matches(/^[A-Za-z]+$/, "Last name must contain alphabetic characters only")
          .min(2)
          .max(30),
        email: yup
          .string()
          .required()
          .email("Invalid email address")
          .matches(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            "Email must be alphanumeric"
          ),
      });
      try {
        await schemaValidation.validate(data);
        return null; // No validation errors
      } catch (error) {
        return error; // Validation error object
      }
};
