// OOP in js.

function User(username, loginCount, isLoggedIn) {
    this.username = username;
    this.loginCount = loginCount;
    this.isLoggedIn = isLoggedIn;

    this.greeting = function () {
        console.log(`Hello ${this.username}!`);
    }
}

const userOne = new User("John", 2, true);
const userTwo = new User("Sam", 1, false);

console.log(userOne);
console.log(userTwo);