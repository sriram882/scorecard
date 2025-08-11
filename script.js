let innings = 1;
let runs = 0;
let wickets = 0;
let balls = 0;

let batsmenStats = {};
let bowlerStats = {};

let teamScores = { 1: 0, 2: 0 };

function addBall() {
    const batsmanName = document.getElementById('batsmanName').value.trim();
    const runsScored = parseInt(document.getElementById('runsScored').value) || 0;
    const wicketTaken = parseInt(document.getElementById('wicketsTaken').value) || 0;
    const bowlerName = document.getElementById('bowlerName').value.trim();

    if (isInputsDisabled()) return; // prevent if innings over

    // Update team score
    runs += runsScored;
    if (wicketTaken > 0) wickets += wicketTaken;
    balls++;

    // Update batsman stats
    if (batsmanName) {
        if (!batsmenStats[batsmanName]) {
            batsmenStats[batsmanName] = { runs: 0, balls: 0 };
        }
        batsmenStats[batsmanName].runs += runsScored;
        batsmenStats[batsmanName].balls++;
    }

    // Update bowler stats
    if (bowlerName) {
        if (!bowlerStats[bowlerName]) {
            bowlerStats[bowlerName] = { overs: 0, runs: 0, wickets: 0, ballsBowled: 0 };
        }
        bowlerStats[bowlerName].runs += runsScored;
        bowlerStats[bowlerName].wickets += wicketTaken;
        bowlerStats[bowlerName].ballsBowled++;
        bowlerStats[bowlerName].overs = `${Math.floor(bowlerStats[bowlerName].ballsBowled / 6)}.${bowlerStats[bowlerName].ballsBowled % 6}`;
    }

    updateDisplay();

    // Auto switch innings if wickets = 10 OR overs = 15
    if (wickets >= 10 || balls >= 15 * 6) {
        disableInputs();
        alert(`Innings ${innings} ended! Auto switching...`);
        setTimeout(() => switchInnings(), 3000); // delay before switch
    }
}

function updateDisplay() {
    document.getElementById('team-score').textContent = `${runs} / ${wickets}`;
    document.getElementById('team-overs').textContent = `Overs: ${Math.floor(balls / 6)}.${balls % 6}`;

    // Current Run Rate
    let crr = balls > 0 ? (runs / (balls / 6)).toFixed(2) : "0.00";
    document.getElementById('team-overs').textContent += ` | CRR: ${crr}`;

    // Required Run Rate in 2nd innings
    if (innings === 2) {
        let target = teamScores[1] + 1;
        let runsNeeded = target - runs;
        let ballsRemaining = (15 * 6) - balls;
        if (ballsRemaining > 0) {
            let rrr = (runsNeeded / (ballsRemaining / 6)).toFixed(2);
            document.getElementById('team-overs').textContent += ` | RRR: ${rrr}`;
        }
    }

    // Update batsmen table
    const batsmenTable = document.getElementById('batsmen-table');
    batsmenTable.innerHTML = `<tr><th>Name</th><th>Runs</th><th>Balls</th><th>Strike Rate</th></tr>`;
    for (let name in batsmenStats) {
        let player = batsmenStats[name];
        let strikeRate = ((player.runs / player.balls) * 100).toFixed(2);
        batsmenTable.innerHTML += `<tr><td>${name}</td><td>${player.runs}</td><td>${player.balls}</td><td>${strikeRate}</td></tr>`;
    }

    // Update bowler table
    const bowlerTable = document.getElementById('bowler-table');
    bowlerTable.innerHTML = `<tr><th>Name</th><th>Overs</th><th>Runs</th><th>Wickets</th></tr>`;
    for (let name in bowlerStats) {
        let player = bowlerStats[name];
        bowlerTable.innerHTML += `<tr><td>${name}</td><td>${player.overs}</td><td>${player.runs}</td><td>${player.wickets}</td></tr>`;
    }
}

function switchInnings() {
    teamScores[innings] = runs;

    // Match over after 2nd innings
    if (innings === 2) {
        let result = "";
        if (teamScores[1] > teamScores[2]) {
            result = `Team 1 (India) wins by ${teamScores[1] - teamScores[2]} runs!`;
        } else if (teamScores[2] > teamScores[1]) {
            result = `Team 2 (Australia) wins by ${10 - wickets} wickets!`;
        } else {
            result = "Match Tied!";
        }
        alert("🏆 Match Over! " + result);
        disableInputs();
        return;
    }

    // Reset for next innings
    innings++;
    runs = 0;
    wickets = 0;
    balls = 0;
    batsmenStats = {};
    bowlerStats = {};
    document.getElementById('innings').textContent = `Innings: ${innings} (${innings % 2 === 0 ? 'Australia' : 'India'} Batting)`;
    document.getElementById('batting-team').textContent = innings % 2 === 0 ? 'Australia' : 'India';
    enableInputs();
    updateDisplay();
}

function disableInputs() {
    document.querySelectorAll('.controls input, .controls button').forEach(el => el.disabled = true);
}

function enableInputs() {
    document.querySelectorAll('.controls input, .controls button').forEach(el => el.disabled = false);
}

function isInputsDisabled() {
    return document.querySelector('.controls input').disabled;
}
