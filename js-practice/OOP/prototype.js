function createUser(username, score){
    this.username = username; // what is this.username here? what if I don't write this keyword with username? can i write this.name = username?
    this.score = score; // what is this.score here? what if I don't write this keyword with score?

    this.info = function () {
        console.log(`Hello ${this.username}! & your score is ${this.score}`);
    }
}

createUser.prototype.increment = function() // what is .increment here? what is .prototype here?
{
    this.score++;
}

createUser.prototype.printMe = function(){ // what is .printMe here?
    console.log(`Score of ${this.username} is ${this.score}!`);
}

// I am getting error when I am not writing new keyword here? what is new keyword, give simple answer to understand and simple answer for interview? why am I getting error when I am not writing new keyword?
const classical = new createUser("Sindarov", 7.5);
const blitz = new createUser("Gukesh", 5.5);

classical.increment();
// what is the difference between creating blitz.printMe() & blitz.info()
blitz.printMe();
blitz.info();

// My Questions:
// what is the importance of new keyword? why am I getting error when not writing keyword?
// what if I not write this in here "this.username = username"?
// Make me understand what is prototype ? how is it implemented here? why is it important in js?
// Classes exists in js syntactly not no in underlying mechanics. what does it means, then what is the point to class that exists in syntax only?