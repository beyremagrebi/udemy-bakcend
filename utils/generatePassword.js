const bcrypt = require("bcryptjs");
const generator = require("generate-password");

async function generatePasswordHashed(minLength, maxLength) {
  const length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
  let password = generator.generate({ length, numbers: true, symbols: true, lowercase: true, uppercase: true });
  console.log(password);
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);
  return { hashedPassword, plainPassword: password };
}

module.exports = generatePasswordHashed;
