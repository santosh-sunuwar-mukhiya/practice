class User{
    constructor(name){
        this.username = name;
    }

    logMe(){
        console.log(`Logged in: ${this.username}`);
    }
}

class Teacher extends User{
    constructor(name, email, password) {
        super(name);
        this.email = email;
        this.password = password;
    }

    addCourse(){
        console.log(`Adding course...`);
    }

    teacherInfo(){
    console.log(`Teacher info - Email: ${this.email}, Name: ${this.username}`);}
}

const sam = new Teacher("sam", "sam@gmail.com", 1234);
sam.addCourse();
sam.logMe();
sam.teacherInfo();
console.log(sam instanceof User);