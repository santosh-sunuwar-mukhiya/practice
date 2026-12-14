// =====================================================================
// PART 1: Your code, traced
// =====================================================================

class User {
    constructor(name, password, email) {
        // This does NOT directly create a property called "name".
        // The class has a setter called "name", so this line CALLS it:
        // set name(value) runs with value = name
        this.name = name;

        // Same here: these call set password() and set email()
        this.password = password;
        this.email = email;

        // After the constructor, the object really holds only:
        // { _name: 'Sam', _password: '123', _email: 'sam@edu.np' }
    }

    // Runs when you READ user.name
    get name() {
        return this._name.toUpperCase(); // reads the stored value
    }

    // Runs when you WRITE user.name = something (constructor included)
    set name(value) {
        this._name = value; // THIS line is what creates _name
    }

    get email() {
        return this._email.toUpperCase();
    }

    set email(value) {
        this._email = value;
    }

    get password() {
        // A getter can return something different from what is stored.
        // _password stays '123', only the returned value is '123Abc'
        return `${this._password}Abc`;
    }

    set password(value) {
        this._password = value;
    }
}

const sam = new User('Sam', '123', 'sam@edu.np');

console.log(sam.name);     // SAM  (get name runs, no () needed)
console.log(sam.email);    // SAM@EDU.NP
console.log(sam.password); // 123Abc

// Proof of what is actually stored
console.log(Object.keys(sam)); // [ '_name', '_password', '_email' ]

// "_" is only a naming convention. It protects nothing.
console.log(sam._password);       // 123
console.log(JSON.stringify(sam)); // includes the raw password!


// =====================================================================
// PART 2: How you would use them properly
// =====================================================================

class Account {
    // # means truly private: code outside the class cannot touch these.
    // They must be declared here.
    #name;
    #email;
    #password;

    constructor(name, email, password) {
        // All three go through setters, so they are validated on creation too
        this.name = name;
        this.email = email;
        this.password = password;
    }

    get name() {
        return this.#name;
    }

    // USE 1: VALIDATION. Bad data cannot get in.
    set name(value) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new Error('Name is required');
        }
        this.#name = value.trim();
    }

    get email() {
        return this.#email;
    }

    // USE 2: CLEANING. Do it once on the way IN, not on every read.
    set email(value) {
        if (typeof value !== 'string' || !value.includes('@')) {
            throw new Error('Invalid email');
        }
        this.#email = value.trim().toLowerCase();
    }

    // USE 3: WRITE-ONLY. A setter with no getter.
    // Reading account.password gives undefined.
    set password(value) {
        if (typeof value !== 'string' || value.length < 8) {
            throw new Error('Password must be at least 8 characters');
        }
        // Real apps store a hash (e.g. bcrypt), never plain text
        this.#password = value;
    }

    // Instead of handing out the password, answer a yes/no question
    isPasswordCorrect(attempt) {
        return attempt === this.#password;
    }

    // USE 4: COMPUTED value. Nothing called "initial" is stored.
    get initial() {
        return this.#name[0].toUpperCase();
    }

    // USE 5: READ-ONLY. A getter with no setter.
    get domain() {
        return this.#email.split('@')[1];
    }

    // JSON.stringify ignores class getters and # fields,
    // so say explicitly what should be sent (e.g. in an API response)
    toJSON() {
        return { name: this.name, email: this.email };
    }
}

const ram = new Account('  Ram ', 'RAM@edu.np', 'secret123');

console.log(ram.name);     // Ram
console.log(ram.email);    // ram@edu.np
console.log(ram.initial);  // R
console.log(ram.domain);   // edu.np
console.log(ram.password); // undefined
console.log(ram.isPasswordCorrect('secret123')); // true
console.log(JSON.stringify(ram)); // {"name":"Ram","email":"ram@edu.np"}

try {
    ram.email = 'not-an-email'; // setter rejects it
} catch (error) {
    console.log(error.message); // Invalid email
}


// =====================================================================
// PART 3: Gotchas
// =====================================================================

// 1. Infinite recursion
//    set name(value) { this.name = value; } // setter calls itself forever
//    get name() { return this.name; }       // getter calls itself forever
//    Result: RangeError: Maximum call stack size exceeded

// 2. Writing to a getter-only property (ram.domain = 'x')
//    Strict mode (ES modules, class bodies): TypeError
//    Plain non-strict script: silently ignored

// 3. Getters are read like properties.
//    ram.initial    -> 'R'
//    ram.initial()  -> TypeError: ram.initial is not a function

// 4. Keep getters cheap and free of side effects. Someone reading
//    user.name does not expect a database call or a data change.

// 5. They work in plain objects too
const cart = {
    prices: [100, 250],
    get total() {
        return this.prices.reduce((sum, price) => sum + price, 0);
    },
};
console.log(cart.total); // 350