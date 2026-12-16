//
// const promiseOne = new Promise(function(resolve, reject) {
//     // Do an async task.
//     //DB calls, cryptography, network.
//     setTimeout(function() {
//         console.log("Async Task is completed!");
//         resolve(); // Promise is only confused after the task is completed or rejected!
//     }, 1000)
// })
//
// promiseOne.then(function() {
//     console.log("Promise Confused!");
//     console.log("****************************************************************");
// })
//
// // console.log(promiseOne);
//
// // second Promise
// new Promise(function(resolve, reject) {
//     setTimeout(function() {
//         console.log("Async Two is completed!");
//         resolve();
//     }, 1000)
// }).then(function() {
//     console.log("Async two resolved.");
//     console.log("****************************************************************");
// })
//
// // Third Promise.
// const promiseThree = new Promise(function(resolve, reject) {
//     setTimeout(function() {
//         console.log("Async Three is completed!");
//         resolve({name: "Sindarov", email: "Sindarov@gmail.com"});
//     }, 1000)
// })
//
// promiseThree.then(function(chess) {
//     console.log("Promise Three is completed!");
//     console.log(chess);
//     console.log("****************************************************************");
// })
//
// // Fourth Promise
// const promiseFour = new Promise(function(resolve, reject) {
//     setTimeout(function() {
//         let error = false;
//         if(!error){
//             console.log("Async Four is completed!");
//             resolve({username: "Santosh", password: "1234567890"});
//         }else{
//             console.log("You got an error!");
//             reject('Error: Something went wrong!');
//         }
//
//     }, 1000)
// });
//
// promiseFour
//     .then(function(user) {
//     console.log(user);
//     return user?.username;
// })
//     .then(function(username) {
//         console.log(username);
//         // console.log("****************************************************************");
//     })
//     .catch(function(err) {
//         console.log(err);
//         // console.log("****************************************************************");
//     })
//     .finally(function() {
//         console.log("Finally: Promise is resolved or rejected!");
//         console.log("****************************************************************");
//     });
//
// Promise Five.
// const promiseFive = new Promise(function(resolve, reject) {
//     setTimeout(function() {
//         let error = false;
//         if(error){
//             reject('Error: Something went wrong!');
//         }else{
//             console.log("Async Five is completed!");
//             resolve({username: "Santosh", password: "1234567890"});
//         }
//     }, 1000)
// })
//
// async function consumePromiseFive(){
//     try{
//         const response = await promiseFive;
//         console.log(response);
//         // console.log("****************************************************************");
//     }catch(err){
//         console.log(err);
//         // console.log("****************************************************************");
//     }finally{
//         console.log("****************************************************************");
//     }
// }
//
// consumePromiseFive();

// using fetch object
// async function getUsers(){
//     try{
//         const response = await fetch('https://randomuser.me/api/');
//         // console.log(response);
//         const data = await response.json();
//         console.log(data.results[0]);
//         console.log(data?.results[0]?.["email"]); // is it correct or not?
//     }catch(err){
//         console.log(err);
//     }finally{
//         console.log('Finally: fetched or got error');
//     }
// }
//
// getUsers();

// fetch using chaining method.
fetch('https://api.github.com/users/santosh-sunuwar-mukhiya')
.then(res => res.json())
.then(data => console.log(data.followers))
.catch(err => console.log(err))
    .finally(() =>{
    console.log(`Finally: Promise either resolved or rejected!`);
})
