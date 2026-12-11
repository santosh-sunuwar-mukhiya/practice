// what is prototype in js?
function multiplitedBy5(num) {
    return num * 5;
}

multiplitedBy5.power = 2;
// console.log(multiplitedBy5(5));
// console.log(multiplitedBy5.power);
// console.log(multiplitedBy5.prototype); // what does this line means? I got the {} as output? why?



let chessPlayers = {
    tal: 'Mikhail Tal',
    fischer: 'Bobby Fischer',

    getAchievements: function() {
        console.log(`${this.username} is world champion!`);
    }
}

Object.prototype.wc = function () {
    console.log(`present wc is present in all objects`);
} // isn't it similar like creating constructor as it will be present by default on every new obejct created?

chessPlayers.wc();
