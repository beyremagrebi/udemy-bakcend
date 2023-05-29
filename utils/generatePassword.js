const bcrypt = require("bcryptjs");
// npm i generate-password (todo implementation of generate-password)
// const password = generator.generate({ length: 32, numbers: true, symbols: true, lowercase: true, uppercase: true });


async function generatePasswordHashed(minLength, maxLength) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";

  const length =
    Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars.charAt(randomIndex);
  }
  console.log(password);
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);
  return { hashedPassword, plainPassword: password };
}

module.exports = generatePasswordHashed;
