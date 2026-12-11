// =====================================
// memorizer_core.js
// Version 9 — Core Logic with Voice + Universal Lists
// Last updated: 2026-10-19
// =====================================

const DEV_MODE = true;
console.log("Loaded memorizer_core.js — Version 9 (Core Logic + Voice)");

// =====================================
// THREE MEMORY LISTS (UNIVERSAL)
// =====================================

let listA = JSON.parse(localStorage.getItem("mem_list_1") || "[]");
let listB = JSON.parse(localStorage.getItem("mem_list_2") || "[]");
let listC = JSON.parse(localStorage.getItem("mem_list_3") || "[]");
let foundationalList = [];
let prophecyList = [];
let christmasList = [];

let currentList = [];
let currentListName = "FOUNDATION";
let currentVerseIndex = 0;

// =====================================
// DOM ELEMENTS
// =====================================
const toggleVerseBtn =
    document.getElementById("toggleVerseBtn");
const refInput = document.getElementById("refInput");
const verseDisplay = document.getElementById("verseDisplay");
const statusDisplay = document.getElementById("statusDisplay");
const wordInput = document.getElementById("wordInput");

const nextBtn = document.getElementById("nextBtn");
const playBtn = document.getElementById("playBtn");
const resetBtn = document.getElementById("resetBtn");

const userRefInput = document.getElementById("userRefInput");
const userTextInput = document.getElementById("userTextInput");
const addUserVerseBtn = document.getElementById("addUserVerseBtn");
const userVersesDiv = document.getElementById("user-verses");

const listSelector = document.getElementById("mv_list_selector");

const voiceToggleBtn =
    document.getElementById("voiceToggleBtn");

const verseDialog =
    document.getElementById("verseDialog");
console.log("verseDialog =", verseDialog);

const verseDialogReference =
    document.getElementById("verseDialogReference");
console.log("verseDialogReference =", verseDialogReference);

const verseDialogText =
    document.getElementById("verseDialogText");
console.log("verseDialogText =", verseDialogText);

const closeVerseDialogBtn =
    document.getElementById("closeVerseDialogBtn");
console.log("closeVerseDialogBtn =", closeVerseDialogBtn);

let currentWords = [];
let index = 0;
let mistakes = 0;

let currentVerseText = "";
let currentVerseReference = "";
let voiceControlEnabled = false;

// =====================================
// TEXT-TO-SPEECH
// =====================================
// =====================================
// TEXT-TO-SPEECH
// =====================================

let speechVoices = [];

function loadVoices() {
    speechVoices = speechSynthesis.getVoices();
}

loadVoices();

if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
}

function detectSpanish(text) {
    return (
        /[áéíóúñü¿¡]/i.test(text) ||
        /\b(dios|jesús|jesucristo|señor|porque|amor|vida|verdad|cielo|tierra|gracia|fe|pecado|salvación|mundo|padre|hijo)\b/i.test(text)
    );
}

function findVoice(langPrefix) {
    return speechVoices.find(v =>
        v.lang &&
        v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
    );
}

function speak(text) {
    if (!text) return;

    const u = new SpeechSynthesisUtterance(text);

    u.rate = 1.0;
    u.pitch = 1.0;

    if (detectSpanish(text)) {
        u.lang = "es-ES";

        const spanishVoice =
            findVoice("es") ||
            findVoice("es-es") ||
            findVoice("es-mx");

        if (spanishVoice) {
            u.voice = spanishVoice;
        }

        if (DEV_MODE) {
            console.log("Spanish voice:", spanishVoice ? spanishVoice.name : "none found");
        }
    } else {
        u.lang = "en-US";

        const englishVoice = findVoice("en");

        if (englishVoice) {
            u.voice = englishVoice;
        }

        if (DEV_MODE) {
            console.log("English voice:", englishVoice ? englishVoice.name : "none found");
        }
    }

    speechSynthesis.speak(u);
}






// =====================================
// BEEP SOUND
// =====================================

function beep() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = 800;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
}

// =====================================
// EVENT HOOKS
// =====================================

function onLoadVerse(text, reference) {

    let [bookAndChapter, verseStr] = reference.split(":");

    let parts = bookAndChapter.trim().split(" ");
    let verse = verseStr;
    let chapter = parts.pop();
    let book = parts.join(" ");



    if (detectSpanish(text)) {

        // Spanish reference announcement
        speak(book + " capítulo " + chapter + ", versículo " + verse);

    } else {

        // English reference announcement
        speak(book + " chapter " + chapter + ", verse " + verse);

    }

    speak(text);

    if (DEV_MODE) {
        console.log("Loaded verse:", reference);
    }
}

function onCorrectWord(expected) {
    if (DEV_MODE) console.log("Correct word:", expected);
}

function onIncorrectWord(expected, typed) {
    if (DEV_MODE) console.log("Incorrect:", typed, "Expected:", expected);
    speak("Incorrect. Expected " + expected);
}

function onVerseComplete(mistakes) {
    if (mistakes === 0) speak("Perfect recitation. No mistakes.");
    else speak("Verse complete. You made " + mistakes + " mistakes.");

    if (DEV_MODE) console.log("Verse complete. Mistakes:", mistakes);
}

// =====================================
// LOAD VERSE
// =====================================

refInput.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        loadVerse(refInput.value.trim());
    }
});

function loadVerse(reference) {

    if (!reference) return;

    let match = currentList.find(
        v => v.ref.toLowerCase() === reference.toLowerCase()
    );

    if (!match) {
        verseDisplay.textContent =
            "Verse not found in selected list.";
        currentWords = [];
        index = 0;
        mistakes = 0;
        return;
    }

    currentWords = match.text.split(/\s+/);
currentVerseText = match.text;
    index = 0;
    mistakes = 0;
currentVerseReference = match.ref;

verseDisplay.textContent = "";
toggleVerseBtn.textContent =
    "👁 Show Verse";

    statusDisplay.textContent =
        "Listen to the verse, then begin typing.";

    wordInput.value = "";
    wordInput.focus();

//    onLoadVerse(match.text, match.ref);
}



toggleVerseBtn.addEventListener("click", () => {


console.log("Reference =", currentVerseReference);
console.log("Text =", currentVerseText);


    verseDialogReference.textContent =
        currentVerseReference;

    verseDialogText.textContent =
        currentVerseText;




    verseDialog.showModal();

});

closeVerseDialogBtn.addEventListener("click", () => {

    verseDialog.close();

});


// =====================================
// NEXT VERSE
// =====================================

function loadNextVerse() {
    if (currentList.length === 0) {
        statusDisplay.textContent = "No verses in this list.";
        return;
    }

    if (!refInput.value.trim()) currentVerseIndex = 0;
    else {
        currentVerseIndex++;
        if (currentVerseIndex >= currentList.length) currentVerseIndex = 0;
    }

    let nextRef = currentList[currentVerseIndex].ref;
    refInput.value = nextRef;
    loadVerse(nextRef);
}

nextBtn.addEventListener("click", loadNextVerse);

// =====================================
// DISPLAY
// =====================================

function updateVerseDisplay() {

    verseDisplay.textContent =
        currentWords.slice(0, index).join(" ");
}

// =====================================
// BUTTONS
// =====================================

playBtn.addEventListener("click", () => {

if (speechSynthesis.speaking) {

    speechSynthesis.cancel();

    playBtn.textContent = "▶ Play";

    return;
}

    index = 0;
    mistakes = 0;
    updateVerseDisplay();
    statusDisplay.textContent = "Play verse. Type the first word.";
    wordInput.value = "";
    wordInput.focus();

let reference = refInput.value.trim();

if (!reference) {

    if (currentList.length === 0) {
        statusDisplay.textContent =
            "No verses in this list.";
        return;
    }

    currentVerseIndex = 0;

    reference = currentList[0].ref;

    refInput.value = reference;
}

    let match = currentList.find(v => v.ref.toLowerCase() === reference.toLowerCase());

if (match) {

    playBtn.textContent = "■ Stop";

    onLoadVerse(match.text, match.ref);
}


});

resetBtn.addEventListener("click", () => {

    if (currentList.length === 0) {
        statusDisplay.textContent =
            "No verses in this list.";
        return;
    }

    currentVerseIndex = 0;

    const firstVerse =
        currentList[0].ref;

    refInput.value = firstVerse;

    loadVerse(firstVerse);

    statusDisplay.textContent =
        "Restarted at beginning of list.";

    if (DEV_MODE) {
        console.log("Restarted list.");
    }
});
// =====================================
// ADD VERSE (TO CURRENT LIST)
// =====================================

addUserVerseBtn.addEventListener("click", () => {
    let ref = userRefInput.value.trim();
    let text = userTextInput.value.trim();

    if (!ref || !text) return;



    if (currentListName === "FOUNDATION") {

        statusDisplay.textContent =
            "Foundational verses cannot be edited.";

        return;
    }


    if (currentListName === "A") {
        listA.push({ ref, text });
        localStorage.setItem("mem_list_1", JSON.stringify(listA));
        currentList = listA;
    } else if (currentListName === "B") {
        listB.push({ ref, text });
        localStorage.setItem("mem_list_2", JSON.stringify(listB));
        currentList = listB;
    } else {
        listC.push({ ref, text });
        localStorage.setItem("mem_list_3", JSON.stringify(listC));
        currentList = listC;
    }

    currentVerseIndex = 0;

    userRefInput.value = "";
    userTextInput.value = "";

    renderUserVerses();

    if (DEV_MODE) console.log("Added verse:", ref, "to list", currentListName);
});

// =====================================
// RENDER LIST
// =====================================

function renderUserVerses() {
    userVersesDiv.innerHTML = "";

    currentList.forEach((v, i) => {
        let div = document.createElement("div");
        div.className = "verse-item";

        div.innerHTML = `
            <strong>${v.ref}</strong><br>
            ${v.text}<br>
${
currentListName === "FOUNDATION"
? ""
: `<button class="delete-btn"
    data-index="${i}">
    Delete
   </button>`
}
        `;

        userVersesDiv.appendChild(div);
    });

    document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            let idx = btn.getAttribute("data-index");

            if (currentListName === "A") {
                listA.splice(idx, 1);
                localStorage.setItem("mem_list_1", JSON.stringify(listA));
                currentList = listA;
            } else if (currentListName === "B") {
                listB.splice(idx, 1);
                localStorage.setItem("mem_list_2", JSON.stringify(listB));
                currentList = listB;
            } else {
                listC.splice(idx, 1);
                localStorage.setItem("mem_list_3", JSON.stringify(listC));
                currentList = listC;
            }

            loadSelectedList();

            if (DEV_MODE) console.log("Deleted verse at index:", idx, "from list", currentListName);

if (currentList.length > 0) {
    refInput.value = currentList[0].ref;
}

        });
    });
}

async function loadFoundationalList() {

    try {

        const response =
            await fetch(
                "foundational_memory_verses.json"
            );

        const data =
            await response.json();

        foundationalList =
            data.verses || [];

        console.log(
            "Loaded foundational list:",
            foundationalList.length
        );

    } catch (err) {

        console.error(
            "Could not load foundational list:",
            err
        );

    }

}

async function loadProphecyList() {
    try {
        const response =
            await fetch("prophecy.json");

        const data =
            await response.json();

        prophecyList =
            data.verses || [];

        console.log(
            "Loaded prophecy list:",
            prophecyList.length
        );
    } catch (err) {
        console.error(
            "Could not load prophecy list:",
            err
        );
    }
}

async function loadChristmasList() {
    try {
        const response =
            await fetch("christmas.json");

        const data =
            await response.json();

        christmasList =
            data.verses || [];

        console.log(
            "Loaded christmas list:",
            christmasList.length
        );
    } catch (err) {
        console.error(
            "Could not load christmas list:",
            err
        );
    }
}

// =====================================
// LIST SELECTOR
// =====================================


function loadSelectedList() {

    listA =
        JSON.parse(
            localStorage.getItem("mem_list_1") || "[]"
        );

    listB =
        JSON.parse(
            localStorage.getItem("mem_list_2") || "[]"
        );

    listC =
        JSON.parse(
            localStorage.getItem("mem_list_3") || "[]"
        );

    const sel =
        listSelector.value;


if (sel === "FOUNDATION") {
    currentList =
        foundationalList;
    currentListName =
        "FOUNDATION";
}
else if (sel === "PROPHECY") {
    currentList =
        prophecyList;
    currentListName =
        "PROPHECY";
}
else if (sel === "CHRISTMAS") {
    currentList =
        christmasList;
    currentListName =
        "CHRISTMAS";
}
else if (sel === "A") {
    currentList =
        listA;
    currentListName =
        "A";
}
else if (sel === "B") {
    currentList =
        listB;
    currentListName =
        "B";
}
else {
    currentList =
        listC;
    currentListName =
        "C";
}  


    currentVerseIndex = 0;

    renderUserVerses();

    if (currentList.length > 0) {

        refInput.value =
            currentList[0].ref;

        loadVerse(
            currentList[0].ref
        );

    }


}

listSelector.addEventListener(
    "change",
    loadSelectedList
);

async function initializeMemorizer() {

    await loadFoundationalList();
    await loadProphecyList();
    await loadChristmasList();

    listSelector.value = "FOUNDATION";

    loadSelectedList();

    updateVoiceButton();
}

initializeMemorizer();





// =====================================
// VOICE COMMANDS
// =====================================

window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
if (window.SpeechRecognition) {
    recognizer = new SpeechRecognition();
    recognizer.continuous = true;
    recognizer.interimResults = false;
    recognizer.lang = "en-US";
    recognizer.onresult = (event) => {
        let transcript = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();

        if (DEV_MODE) console.log("Voice command:", transcript);
        if (transcript.includes("next")) loadNextVerse();
else if (transcript.includes("repeat")) playBtn.click();
else if (transcript.includes("play")) playBtn.click();
        else if (transcript.includes("start over")) resetBtn.click();
        else if (transcript.includes("load list a")) {
            listSelector.value = "A";
            loadSelectedList();
        }
        else if (transcript.includes("load list b")) {
            listSelector.value = "B";
            loadSelectedList();
        }
        else if (transcript.includes("load list c")) {
            listSelector.value = "C";
            loadSelectedList();
        }
else if (transcript.includes("load foundational")) {
    listSelector.value = "FOUNDATION";
    loadSelectedList();
}
        else if (transcript.includes("read verse")) {
            loadVerse(refInput.value.trim());
        }
        else if (transcript.includes("stop")) {
            speechSynthesis.cancel();
        }
    };
    recognizer.onerror = (event) => {
        if (DEV_MODE) console.log("Voice error:", event.error);
    };
} else {
    console.warn("SpeechRecognition not supported in this browser.");
}

function updateVoiceButton() {

    if (!voiceToggleBtn) return;

    if (voiceControlEnabled) {

        voiceToggleBtn.textContent =
            "🟢 Voice Control ON";

    } else {

        voiceToggleBtn.textContent =
            "🔴 Voice Control OFF";
    }
}

function startVoiceControl() {
    if (!recognizer) {
        statusDisplay.textContent = "Voice control not supported in this browser.";
        return;
    }
    recognizer.start();
   
statusDisplay.textContent =
"Voice control ON.";



    if (DEV_MODE) console.log("Voice control started.");
}

function stopVoiceControl() {
    if (!recognizer) return;
    recognizer.stop();


statusDisplay.textContent =
"Voice control OFF.";



    if (DEV_MODE) console.log("Voice control stopped.");
}


voiceToggleBtn.addEventListener(
    "click",
    () => {

        if (!voiceControlEnabled) {

            startVoiceControl();
            voiceControlEnabled = true;

        } else {

            stopVoiceControl();
            voiceControlEnabled = false;
        }

        updateVoiceButton();
    }
);




// =====================================
// INTEGRITY CHECK
// =====================================

if (typeof loadVerse !== "function" ||
    typeof updateVerseDisplay !== "function" ||
    typeof renderUserVerses !== "function") {
    console.error("ERROR: memorizer_core.js is corrupted or incomplete.");
}

// =====================================
// END OF FILE — NOTHING SHOULD BE BELOW THIS LINE
// =====================================