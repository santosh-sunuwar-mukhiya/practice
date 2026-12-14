class User{
    constructor(name, password, email){
        this.name = name;
        this.password = password;
        this.email = email;
    }

    get name(){
        return this._name.toUpperCase();
    }

    set name(value){
        this._name = value;
    }

    get email(){
        return this._email.toUpperCase();
    }

    set email(value){
        this._email = value;
    }

    get password(){
        return `${this._password}Abc`
    }

    set password(value){
        this._password = value;
    }
}

const sam = new User('Sam', '123', 'sam@edu.np');

console.log(sam.name);
console.log(sam.email);
console.log(sam.password);