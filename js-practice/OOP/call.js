// call and this in js.
function SetUsername(username){
    this.name = username;
    console.log(username);
}

function createUser(username, email, password){
    // SetUsername(username) // it is being called but I am not getting in console.log(sam)
    SetUsername.call(this, username);

    this.email = email;
    this.password = password;
}

const sam = new createUser("Sindarov", "sam@gmail.com", 1234);
console.log(sam);