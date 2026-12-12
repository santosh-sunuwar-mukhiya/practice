class User{
    constructor(username){
        this.username = username;
    }

    logMe(){
        console.log(`Logged in as ${sam.username}`);
    }

    static createId(){
        return "123"
    }
}

const sam = new User("Sam");
// sam.logMe();
console.log(sam.createId()); // what is the purpose of creating static methods in js. How to access it?