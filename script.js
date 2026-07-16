/* ==========================================================
   ChronoX Pro Stopwatch
   Part 1 - Core Stopwatch
========================================================== */

// Stopwatch Variables
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;

// Lap Data
let laps = [];

// Stopwatch Display
const hours = document.getElementById("hours");
const minutes = document.getElementById("minutes");
const seconds = document.getElementById("seconds");
const milliseconds = document.getElementById("milliseconds");

// Status
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");

// Date & Time
const currentDate = document.getElementById("currentDate");
const currentClock = document.getElementById("currentClock");

// Buttons
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

// Helper Function
function pad(number, digits = 2) {
    return String(number).padStart(digits, "0");
}

// Format Stopwatch Display
function updateDisplay(time) {

    const hrs = Math.floor(time / 3600000);
    const mins = Math.floor((time % 3600000) / 60000);
    const secs = Math.floor((time % 60000) / 1000);
    const millis = time % 1000;

    hours.textContent = pad(hrs);
    minutes.textContent = pad(mins);
    seconds.textContent = pad(secs);
    milliseconds.textContent = pad(millis, 3);

}

// Live Clock
function updateClock() {

    const now = new Date();

    currentDate.textContent = now.toDateString();

    currentClock.textContent = now.toLocaleTimeString();

}

setInterval(updateClock, 1000);
updateClock();

// Stopwatch Engine
function runStopwatch() {

    elapsedTime = Date.now() - startTime;

    updateDisplay(elapsedTime);

}

// ============================
// Start Button
// ============================

startBtn.addEventListener("click", () => {

    if (isRunning) return;

    startTime = Date.now() - elapsedTime;

    timerInterval = setInterval(runStopwatch, 10);

    isRunning = true;

    statusText.textContent = "Running";

    statusDot.style.background = "#22c55e";

});

// ============================
// Pause Button
// ============================

pauseBtn.addEventListener("click", () => {

    if (!isRunning) return;

    clearInterval(timerInterval);

    isRunning = false;

    statusText.textContent = "Paused";

    statusDot.style.background = "#f59e0b";

});

// ============================
// Reset Button
// ============================

resetBtn.addEventListener("click", () => {

    clearInterval(timerInterval);

    isRunning = false;

    elapsedTime = 0;

    updateDisplay(0);

    statusText.textContent = "Ready";

    statusDot.style.background = "#22c55e";

});

// Initial Display
updateDisplay(0);

/* ==========================================================
   End of Part 1
========================================================== */
/* ==========================================================
   ChronoX Pro Stopwatch
   Part 2 - Lap System & Statistics
========================================================== */

// Lap Buttons
const lapBtn = document.getElementById("lapBtn");
const clearBtn = document.getElementById("clearBtn");
const exportBtn = document.getElementById("exportBtn");

// Statistics
const totalLaps = document.getElementById("totalLaps");
const fastestLap = document.getElementById("fastestLap");
const slowestLap = document.getElementById("slowestLap");
const averageLap = document.getElementById("averageLap");

// Table
const lapTableBody = document.getElementById("lapTableBody");

// Format Time
function formatTime(time){

    const hrs = Math.floor(time / 3600000);
    const mins = Math.floor((time % 3600000) / 60000);
    const secs = Math.floor((time % 60000) / 1000);
    const millis = time % 1000;

    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}.${pad(millis,3)}`;

}

// Update Statistics
function updateStatistics(){

    totalLaps.textContent = laps.length;

    if(laps.length===0){

        fastestLap.textContent="--";
        slowestLap.textContent="--";
        averageLap.textContent="--";

        return;
    }

    const minimum=Math.min(...laps);
    const maximum=Math.max(...laps);

    const average =
        laps.reduce((sum,value)=>sum+value,0)/laps.length;

    fastestLap.textContent=formatTime(minimum);
    slowestLap.textContent=formatTime(maximum);
    averageLap.textContent=formatTime(Math.floor(average));

}

// Highlight Fastest & Slowest
function highlightRows(){

    const rows = lapTableBody.querySelectorAll("tr");

    rows.forEach(row=>{
        row.style.background="transparent";
    });

    rows.forEach((row,index)=>{

        if(laps[index]===Math.min(...laps)){

            row.style.background="#16a34a55";

        }

        if(laps[index]===Math.max(...laps)){

            row.style.background="#dc262655";

        }

    });

}

// Add Lap
lapBtn.addEventListener("click",()=>{

    if(elapsedTime===0) return;

    laps.push(elapsedTime);

    const row=document.createElement("tr");

    row.innerHTML=`

        <td>${laps.length}</td>

        <td>${formatTime(elapsedTime)}</td>

    `;

    lapTableBody.appendChild(row);

    updateStatistics();

    highlightRows();

});

// Clear Laps
clearBtn.addEventListener("click",()=>{

    laps=[];

    lapTableBody.innerHTML="";

    updateStatistics();

});

/* ==========================================================
   End of Part 2
========================================================== */
/* ==========================================================
   ChronoX Pro Stopwatch
   Part 3 - Advanced Features
========================================================== */

// ================================
// Save Laps to Local Storage
// ================================

function saveLaps(){

    localStorage.setItem(
        "chronoxLaps",
        JSON.stringify(laps)
    );

}

// ================================
// Load Laps
// ================================

function loadLaps(){

    const saved =
        JSON.parse(
            localStorage.getItem("chronoxLaps")
        );

    if(!saved) return;

    laps = saved;

    lapTableBody.innerHTML = "";

    laps.forEach((time,index)=>{

        const row=document.createElement("tr");

        row.innerHTML=`

            <td>${index+1}</td>

            <td>${formatTime(time)}</td>

        `;

        lapTableBody.appendChild(row);

    });

    updateStatistics();

    highlightRows();

}

loadLaps();

// ================================
// Save after Lap Added
// ================================

lapBtn.addEventListener("click",()=>{

    saveLaps();

});

// ================================
// Save after Clear
// ================================

clearBtn.addEventListener("click",()=>{

    saveLaps();

});

// ================================
// Export CSV
// ================================

exportBtn.addEventListener("click",()=>{

    let csv="Lap,Time\n";

    laps.forEach((lap,index)=>{

        csv += `${index+1},${formatTime(lap)}\n`;

    });

    const blob =
        new Blob([csv],{
            type:"text/csv"
        });

    const url =
        URL.createObjectURL(blob);

    const link =
        document.createElement("a");

    link.href=url;

    link.download="ChronoX_Laps.csv";

    link.click();

    URL.revokeObjectURL(url);

});

// ================================
// Theme Toggle
// ================================

const themeBtn =
    document.getElementById("themeBtn");

themeBtn.addEventListener("click",()=>{

    document.body.classList.toggle("light");

});

// ================================
// Keyboard Shortcuts
// ================================

document.addEventListener("keydown",(e)=>{

    if(e.code==="Space"){

        e.preventDefault();

        if(isRunning){

            pauseBtn.click();

        }else{

            startBtn.click();

        }

    }

    if(e.key==="l" || e.key==="L"){

        lapBtn.click();

    }

    if(e.key==="r" || e.key==="R"){

        resetBtn.click();

    }

});

// ================================
// Welcome Message
// ================================

console.log(
    "ChronoX Pro Stopwatch Loaded Successfully!"
);

/* ==========================================================
   End of Script
========================================================== */