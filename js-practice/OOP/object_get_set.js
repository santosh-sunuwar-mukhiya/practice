// Run with: node oop-for-mern.js

// =====================================================================
// PART 1: Your third way (object literal + Object.create)
// =====================================================================

// A normal object, used here as a PROTOTYPE (a parent for lookups)
const User = {
    _name: 'sam',
    _email: 'sam@ai.com',
    _password: '1234',

    get name() {
        return this._name.toUpperCase(); // "this" = the object you read from
    },
    set name(value) {
        this._name = value;
    },

    get email() {
        return this._email.toUpperCase();
    },
    set email(value) {
        this._email = value;
    },

    get password() {
        return this._password.toUpperCase();
    },
    set password(value) {
        this._password = value;
    },
};

// A new EMPTY object whose prototype is User
const sam = Object.create(User);

console.log(sam);        // {}  nothing of its own
console.log(sam._email); // sam@ai.com  (raw)
console.log(sam.email);  // SAM@AI.COM  (through the getter)

// Behind the scenes, reading sam.email:
// 1. Does sam have "email"?          No
// 2. Does its prototype User?        Yes, a getter
// 3. Run that getter with this = sam
// 4. this._email is not on sam, so it is found on User

sam.email = 'new@ai.com';      // setter runs with this = sam
console.log(Object.keys(sam)); // [ '_email' ]  sam now has its own value
console.log(User._email);      // sam@ai.com    the parent is unchanged


// =====================================================================
// PART 2: static = belongs to the CLASS, not to each object
// =====================================================================

class Member {
    static MIN_PASSWORD_LENGTH = 8; // static attribute: one shared setting
    static #count = 0;              // private static

    constructor(name, role = 'user') {
        this.name = name; // instance attribute: each object has its own
        this.role = role;
        Member.#count++;
    }

    // instance method: needs ONE member's data
    greet() {
        return `Hi ${this.name}`;
    }

    // static getter: about all members together
    static get count() {
        return Member.#count;
    }

    // static factory method: a named way to create an object
    static createAdmin(name) {
        return new Member(name, 'admin');
    }
}

const ram = new Member('Ram');
const admin = Member.createAdmin('Sita');

console.log(ram.greet());                // Hi Ram
console.log(admin.role);                 // admin
console.log(Member.count);               // 2
console.log(Member.MIN_PASSWORD_LENGTH); // 8
console.log(ram.createAdmin);            // undefined: objects don't get statics

// Mongoose has the same split:
//   userSchema.statics.findByEmail   -> User.findByEmail(x)  (whole collection)
//   userSchema.methods.checkPassword -> user.checkPassword(x) (one document)
// Write these with "function", not arrows, so "this" works.


// =====================================================================
// PART 3: OOP ideas that matter
// =====================================================================

// ENCAPSULATION: keep data inside (#sender)
// ABSTRACTION: caller uses send() without knowing how it works
class Notifier {
    #sender;

    constructor(sender) {
        this.#sender = sender;
    }

    send(message) {
        return `${this.#sender}: ${this.format(message)}`;
    }

    format(message) {
        return message;
    }
}

// INHERITANCE: extends reuses the parent, super calls the parent
// POLYMORPHISM: same method name, different behaviour
class UrgentNotifier extends Notifier {
    format(message) {
        return `URGENT ${super.format(message)}`;
    }
}

for (const notifier of [new Notifier('App'), new UrgentNotifier('App')]) {
    console.log(notifier.send('Server restarted'));
}

// The inheritance you will really write in Express
class ApiError extends Error {
    constructor(statusCode, message) {
        super(message); // must run before using "this"
        this.name = 'ApiError';
        this.statusCode = statusCode;
    }
}

try {
    throw new ApiError(404, 'User not found');
} catch (error) {
    console.log(error.statusCode, error.message);
}

// COMPOSITION: "has a" instead of "is a". Prefer it to deep inheritance.
class SignupService {
    constructor(notifier) {
        this.notifier = notifier; // hand in what it needs
    }

    register(name) {
        return this.notifier.send(`${name} signed up`);
    }
}

console.log(new SignupService(new Notifier('Auth')).register('Ram'));

// "this" depends on HOW a function is called. A very common bug.
const loose = ram.greet;
try {
    loose(); // "this" is undefined here
} catch (error) {
    console.log(error.message);
}
console.log(ram.greet.bind(ram)()); // Hi Ram