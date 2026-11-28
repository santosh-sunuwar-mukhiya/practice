// Define a map.
const idNames = new Map();

// Set key-value pairs
idNames.set('name', 'John');
idNames.set('age', 21);
idNames.set('surname', 'Mukhiya');

// Get a value with specific key.
console.log(idNames.get('name'));

// iterate over the key of map.
for(const id of idNames.keys()){
    console.log(idNames.get(id));
}


