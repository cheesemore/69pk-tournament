// 测试可复现性：相同种子生成完全相同的对阵

const crypto = require('crypto');

// 模拟和前端相同的逻辑
function sha256(message) {
    return crypto.createHash('sha256').update(message).digest('hex');
}

function* createPRNG(seed) {
    let h = seed;
    while (true) {
        h = Array.from(new TextEncoder().encode(h))
            .reduce((a, b) => ((a << 5) - a) + b, 0);
        yield Math.abs(h % 10000) / 10000;
    }
}

function shuffleArray(array, prng) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(prng.next().value * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function pickByeTeam(teamsArray, prng) {
    const teamsCopy = [...teamsArray];
    const randomIndex = Math.floor(prng.next().value * teamsCopy.length);
    const byeTeam = teamsCopy[randomIndex];
    const remainingTeams = teamsCopy.filter((_, idx) => idx !== randomIndex);
    return { byeTeam, remainingTeams };
}

// 测试队伍
const teams = Array.from({length:42}, (_,i)=>`队伍${i+1}`);
const testSeed = 'testseed123456';

console.log('测试可复现性，种子：', testSeed);

// 第一次生成
const hash1 = sha256(testSeed);
const prng1 = createPRNG(hash1);
const shuffled1 = shuffleArray(teams, prng1);
const bye2_1 = pickByeTeam(shuffled1, prng1).byeTeam;

// 第二次生成
const hash2 = sha256(testSeed);
const prng2 = createPRNG(hash2);
const shuffled2 = shuffleArray(teams, prng2);
const bye2_2 = pickByeTeam(shuffled2, prng2).byeTeam;

// 对比
const shuffleEqual = JSON.stringify(shuffled1) === JSON.stringify(shuffled2);
const byeEqual = bye2_1 === bye2_2;

console.log('洗牌结果一致：', shuffleEqual);
console.log('轮空队伍一致：', byeEqual);
console.log('整体可复现性：', shuffleEqual && byeEqual ? '✅ 通过' : '❌ 失败');

if (shuffleEqual && byeEqual) {
    console.log('验证成功：相同种子生成完全相同的对阵和轮空结果，比赛完全可复现！');
} else {
    console.error('验证失败：相同种子生成结果不一致！');
}
