class User{
    constructor(username){
        this.username = username;
    }

    logMe(){
        console.log(`Logged in as ${this.username}`);
    }

    static createId(){
        return "123"
    }
}

const sam = new User("Samuel");
sam.logMe();
// console.log(User.createId()); // what is the purpose of creating static methods in js. How to access it?

class Teacher extends User{
    constructor(username, email) {
        super(username);
        this.email = email;
    }

    addAssignment(){
        console.log(`Adding Assignment to ${this.email}`);
    }
}

const teacher = new Teacher("Teacher", "teacher@google.com");
teacher.addAssignment();
teacher.logMe();
console.log(Teacher.createId());