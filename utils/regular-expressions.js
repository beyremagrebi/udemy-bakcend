
// pattern must and only have lower, upper, number, specials, space allowed but not required, with a length between: 8 - 50
const passwordRegEx = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=~`+[{\]}\\|:;"'<,>.?/])[a-zA-Z\d!@#$%^&*()\-_=~`+[{\]}\\|:;"'<,>.?/\s]{8,50}$/;
//NtF?2%sEiO>xa{+cN+H:VHHW$7wu$~_#H

// pattern must ...
const emailRegEx = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]{1,50}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

// pattern must and only have letters (upper and lower), with a length between 2 - 30
const userNameRegEx = /^[a-zA-Z]{2,30}$/;

// pattern must have lower upper cases letters and / , with a length between: 8 and 16
const serialNumberRegEx = /^([a-zA-Z0-9/]{8,16})$/;

// pattern must ...
const phoneRegEx = /^[0-9]{8,16}$/;

// other global needs regular expression must be centrelised here ...
//...

module.exports = { passwordRegEx, emailRegEx, userNameRegEx, serialNumberRegEx, phoneRegEx };