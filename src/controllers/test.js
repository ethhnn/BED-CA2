const bcrypt = require('bcrypt');

const myPassword = "12345"; // <--- Type your desired password here
const saltRounds = 10;

bcrypt.hash(myPassword, saltRounds, (err, hash) => {
    if (err) console.error(err);
    else console.log("YOUR HASH IS:", hash);
});