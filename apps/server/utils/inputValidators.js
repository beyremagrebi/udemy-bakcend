const { passwordRegEx, emailRegEx, serialNumberRegEx, phoneRegEx, userNameRegEx } = require("./regular-expressions");

/**
 * @author djebby
 * @param {string} name
 * @param {string} serialNumber
 * @param {string} email
 * @param {string} phone
 */
module.exports.enterpriseValidator = (name, serialNumber, email, phone) => {
    if (name === undefined || (typeof name) !== 'string' || name.length < 2 || name.length > 30) {
        console.log("INVALIDATE_INPUT=========name========", name);
        return false;
    }

    if (serialNumber === undefined || (typeof serialNumber) !== 'string' || !(serialNumberRegEx.test(serialNumber))) {
        console.log("INVALIDATE_INPUT==========serialNumber=======", serialNumber);
        return false;
    }

    if (email === undefined || (typeof email) !== 'string' || !(emailRegEx.test(email))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    if (phone === undefined || (typeof phone) !== 'string' || !(phoneRegEx.test(phone))) {
        console.log("INVALIDATE_INPUT========phone=========", phone);
        return false;
    }

    return true;
}


exports.userValidator = (newPassword, firstName, lastName, email) => {
    if (newPassword === undefined || (typeof newPassword) !== 'string' || !(passwordRegEx.test(newPassword))) {
        console.log("INVALIDATE_INPUT========password=========", newPassword);
        return false;
    }
    if (firstName === undefined || (typeof firstName) !== 'string' || !(userNameRegEx.test(firstName))) {
        console.log("INVALIDATE_INPUT========firstName=========", firstName);
        return false;
    }
    if (lastName === undefined || (typeof lastName) !== 'string' || !(userNameRegEx.test(lastName))) {
        console.log("INVALIDATE_INPUT========firstName=========", lastName);
        return false;
    }
    if (email === undefined || (typeof email) !== 'string' || !(emailRegEx.test(email))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    return true;
}

exports.userValidatorDefinedValues = (newPassword, firstName, lastName, email) => {
    if (newPassword !== undefined && ((typeof newPassword) !== 'string' || !(passwordRegEx.test(newPassword)))) {
        console.log("INVALIDATE_INPUT========password=========", newPassword);
        return false;
    }
    if (firstName !== undefined && ((typeof firstName) !== 'string' || !(userNameRegEx.test(firstName)))) {
        console.log("INVALIDATE_INPUT========firstName=========", firstName);
        return false;
    }
    if (lastName !== undefined && ((typeof lastName) !== 'string' || !(userNameRegEx.test(lastName)))) {
        console.log("INVALIDATE_INPUT========lastName=========", lastName);
        return false;
    }
    if (email !== undefined && ((typeof email) !== 'string' || !(emailRegEx.test(email)))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    return true;
}

// a second validator to validate just and only the defined key-value pairs
// if for example the serialNumber key-value pair is undefined we dont try to validate it
module.exports.enterpriseValidateDefinedValues = ({ name, serialNumber, email, phone }) => {
    if (name !== undefined && ((typeof name) !== 'string' || name.length < 2 || name.length > 30)) {
        console.log("INVALIDATE_INPUT=========name========", name);
        return false;
    }

    if (serialNumber !== undefined && ((typeof serialNumber) !== 'string' || !(serialNumberRegEx.test(serialNumber)))) {
        console.log("INVALIDATE_INPUT==========serialNumber=======", serialNumber);
        return false;
    }


    if (email !== undefined && ((typeof email) !== 'string' || !(emailRegEx.test(email)))) {
        console.log("INVALIDATE_INPUT=========email========", email);
        return false;
    }

    if (phone !== undefined && ((typeof phone) !== 'string' || !(phoneRegEx.test(phone)))) {
        console.log("INVALIDATE_INPUT========phone=========", phone);
        return false;
    }

    return true;
}

