const bcrypt = require("bcryptjs");
const generator = require("generate-password");

const { passwordRegEx } = require("../utils/regular-expressions");

/**
 * Generates a random password of length between minLength and maxLength,
 * and returns the hashed and plain versions of the password.
 * @author Aziz guennichi && Firas Djebbi
 * @param {number} minLength - The minimum length of the password.
 * @param {number} maxLength - The maximum length of the password.
 * @returns {Promise<{hashedPassword: string, plainPassword: string}>} An object containing the hashed and plain versions of the password.
 */
async function generatePasswordHashed(minLength = 8, maxLength = 50) {
  // Generate a random password of the specified length.
  const length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
  let password;

  // keep trying until the script generated a valid password or he reach the limit of 10 attempts
  for (let i = 0; i < 10; i++) {
    password = generator.generate({
      length,
      numbers: true,
      symbols: true,
      lowercase: true,
      uppercase: true,
      exclude: '"',
      strict: true,
    });
    if (passwordRegEx.test(password)) break;
    else console.log("invalid password generation attempt password is: ", password);
  }
  
  if (!passwordRegEx.test(password)) {
    throw new Error("password auto generation function does not generated a valid password - please update it to match the password regular expression");
  }

  // Generate a salt and hash the password using bcrypt.
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);
  // Return the hashed and plain passwords.
  console.log(password);
  return { hashedPassword, plainPassword: password };
}
module.exports = generatePasswordHashed;
