
communications = [
    { tag: 10, name: "Tim the T-Rex" },
    { tag: 26, name: "Vince the Veloci" },
    { tag: 40, name: "Sue the Bellu" },
    { tag: 47, name: "Dean the Edmon" },
    { tag: 15, name: "Sam the Seismo" },
    { tag: 24, name: "Karen the Cryol" }
]
lotteryNumber = 50
winners = [
    ["Sue the Bellu", "Tim the T-Rex"],
    ["Karen the Cryol", "Vince the Veloci"]
]

function tagSumLottery(communications, lotteryNumber) {
    const winners = [];
    const tagName = new Map();
    for(let i = 0; i < communications.length; i++){
        const difference = lotteryNumber - communications[i].tag;
        if(tagName.has(difference)){
            winners.push([tagName.get(difference), communications[i].name].toSorted());
        }else{
            tagName.set(communications[i].tag, communications[i].name);
        }
    }

    if(winners.length > 0){
        return winners;
    }

    return "No Winners Found.";
}

console.log(tagSumLottery(communications, lotteryNumber));

// Time Complexity: O(n)