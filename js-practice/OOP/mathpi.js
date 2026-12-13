// const pi = Object.getOwnPropertyDescriptor(Math, "PI");
// console.log(pi);

const user = {
    name: "Sam",
    email: "sam@gmail.com",
    age: 21,

    function(){
        console.log(`I am ${this.name}!`);
    }
}

Object.defineProperty(user, "name", {
    writable: false,
    enumerable: true,
    configurable: true
})

// console.log(Object.getOwnPropertyDescriptor(user, "name"));

for(let [key, value] of Object.entries(user)) {
    if(typeof value !== "function") {
        console.log(key, value);
    }
}