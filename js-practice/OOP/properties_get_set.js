// Run with: node constructor-vs-class.js

// =====================================================================
// PART 1: Your code (constructor function, ES5 style)
// =====================================================================

function User(email, password) {
    // Normal properties: visible, changeable, included by JSON.stringify.
    // These lines do NOT go through your setters.
    this._email = email;
    this._password = password;

    // Creates a property "email" that runs a function on read and on write.
    // It stores nothing itself. It is hidden by default (enumerable: false).
    Object.defineProperty(this, "email", {
        get: function get() {          // runs on: sam.email
            return this._email.toUpperCase();
        },
        set: function set(value) {     // runs on: sam.email = "..."
            this._email = value;
        }
    });

    Object.defineProperty(this, "password", {
        get: function get() {
            return `${this._password}Abc`; // NOT encryption, just joining text
        },
        set: function set(value) {
            this._password = value;
        }
    });
    // Every "new User" builds its own copy of these four functions.
}

const sam = new User("sam@gmail.com", "123");

// console.log(JSON.stringify(sam.password)); // "123Abc"  (the getter's result)
// console.log(sam._password);                // 123       (getter skipped)
// console.log(JSON.stringify(sam));          // raw password is in here


// =====================================================================
// PART 2: The same idea with class (ES2015 / ES6, newer)
// =====================================================================

class ClassUser {
    constructor(email) {
        this.email = email; // calls the setter
    }

    // Written once, on ClassUser.prototype, and shared by every object
    get email() {
        return this._email.toUpperCase();
    }

    set email(value) {
        this._email = value;
    }
}

// "Syntactic sugar": underneath, a class is still a function
// console.log(typeof ClassUser); // function
// console.log(Object.getOwnPropertyNames(ClassUser.prototype)); // constructor, email

// But not 100% sugar: a class refuses to run without "new"
// try {
//     ClassUser("a@b.com"); // Class Constructor cannot be invoked with 'new'
// } catch (error) {
//     console.log(error.message);
// }


// =====================================================================
// PART 3: How passwords should be handled
// =====================================================================

// Built into Node. In MERN projects you will usually see bcrypt.
const { scryptSync, randomBytes, timingSafeEqual } = require("node:crypto");

// import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

class SafeUser {
    #salt;         // random value, so equal passwords get different hashes
    #passwordHash; // private, and there is no getter

    constructor(email, password) {
        this.email = email;
        this.password = password; // calls the setter
    }

    // Plain text comes in, only the hash is kept
    set password(value) {
        this.#salt = randomBytes(16);
        this.#passwordHash = scryptSync(value, this.#salt, 64);
    }

    // Login: hash the attempt the same way, then compare the hashes
    checkPassword(attempt) {
        const attemptHash = scryptSync(attempt, this.#salt, 64);
        return timingSafeEqual(attemptHash, this.#passwordHash);
    }
}

const ram = new SafeUser("ram@gmail.com", "123");

console.log(ram.password);             // undefined
console.log(ram.checkPassword("123")); // true
console.log(ram.checkPassword("124")); // false
console.log(JSON.stringify(ram));      // email only

// // "Forgot password" means setting a new one. The old one can't be read back.
// ram.password = "newPassword456";
// console.log(ram.checkPassword("123")); // false
