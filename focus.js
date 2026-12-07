const $ = id => document.getElementById(id);

<script src="focus.js" defer></script>

const $$ = selector =>
    Array.from(document.querySelectorAll(selector));

const STORAGE_KEY = "focusFirstDataV1";

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function number(value, fallback = 0) {
    const result = Number(value);

    return Number.isFinite(result)
        ? result
        : fallback;
}

function text(id, value) {
    const element = $(id);

    if (element) {
        element.textContent = value;
    }
}

function show(id, visible = true) {
    const element = $(id);

    if (element) {
        element.hidden = !visible;
        element.classList.toggle("hidden", !visible);
    }
}

function width(id, value) {
    const element = $(id);

    if (!element) return;

    const percentage = clamp(value, 0, 100);

    if (element.tagName === "PROGRESS") {
        element.max = 100;
        element.value = percentage;
    } else {
        element.style.width = percentage + "%";
    }
}

function listen(id, event, callback) {
    $(id)?.addEventListener(event, callback);
}

function random(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatTime(seconds) {
    seconds = Math.max(0, Math.ceil(seconds));

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    const mm = String(minutes).padStart(2, "0");
    const ss = String(remaining).padStart(2, "0");

    return hours > 0
        ? `${hours}:${mm}:${ss}`
        : `${mm}:${ss}`;
}

function formatMinutes(seconds) {
    const minutes = Math.floor(
        Math.max(0, seconds) / 60
    );

    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;

    if (hours === 0) return `${minutes} min`;
    if (rest === 0) return `${hours} h`;

    return `${hours} h ${rest} min`;
}

function dateKey(date = new Date()) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function addDays(days) {
    const date = new Date();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + days);

    return date;
}

function createId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

function setDisabled(id, disabled) {
    if ($(id)) {
        $(id).disabled = disabled;
    }
}


/* =========================================================
   2. OUTFITS

   These filenames match the user's image folders.
   Capital letters and spaces are important.
   ========================================================= */

const shopItems = [
    {
        "id": "original",
        "folder": "original",
        "name": "Original Whirl",
        "price": 0,
        "description": "Your original little lavender companion."
    },
    {
        "id": "cute",
        "folder": "cute",
        "name": "Sweetheart",
        "price": 50,
        "description": "Whirl’s sweetheart look."
    },
    {
        "id": "sleepy",
        "folder": "sleepy",
        "name": "Sleepy",
        "price": 70,
        "description": "Whirl’s sleepy look."
    },
    {
        "id": "angel",
        "folder": "angel",
        "name": "Angel",
        "price": 150,
        "description": "Whirl’s angel look."
    },
    {
        "id": "frog",
        "folder": "frog",
        "name": "Frog",
        "price": 100,
        "description": "Whirl’s frog look."
    },
    {
        "id": "bunny",
        "folder": "bunny",
        "name": "Bunny",
        "price": 120,
        "description": "Whirl’s bunny look."
    }
];

const ROBOT_FILES = Object.fromEntries(shopItems.map(item => [item.id, {"normal": "normal.png", "happy": "happy.png", "excited": "excited.png", "sleepy": "sleepy.png", "sad": "sad.png", "angry": "angry.png", "shy": "shy.png", "confused": "confused.png"}]));

function normalizeOutfit(id) {
    return ({Original: "original", Cute: "cute", kawaii: "cute"})[id] || id;
}
function robotPath(outfit, emotion = "normal") {
    const item = shopItems.find(item => item.id === outfit) || shopItems[0];
    const files = ROBOT_FILES[item.id];
    return "images/" + item.folder + "/" + (files[emotion] || files.normal);
}
function defaultData() {
    return {
        tasks: [],
        stars: 0,
        xp: 0,

        owned: ["original"],
        equipped: "original",

        displayName: "Focus Star",

        happiness: 100,
        energy: 100,

        totalFocusSeconds: 0,

        rewardSeconds: 0,
        xpSeconds: 0,

        rewardVersion: 2,

        history: [],

        soundEnabled: true,
        remindersEnabled: true,

        theme: "light",

        freeStudyMinutes: 0,
        focusMinutes: 25,
        breakMinutes: 5,

        splitSessions: false,

        activeStudy: null
    };
}

function normalizeData(saved) {
    const defaults = defaultData();

    if (!saved || typeof saved !== "object") {
        return defaults;
    }

    const result = {
        ...defaults,
        ...saved
    };

    result.stars = Math.max(
        0,
        Math.floor(number(saved.stars))
    );

    result.xp = Math.max(
        0,
        Math.floor(number(saved.xp))
    );

    result.totalFocusSeconds = Math.max(
        0,
        number(saved.totalFocusSeconds)
    );

    result.happiness = clamp(
        number(saved.happiness, 100),
        0,
        100
    );

    result.energy = clamp(
        number(saved.energy, 100),
        0,
        100
    );

    result.displayName = String(
        saved.displayName || "Focus Star"
    ).slice(0, 40);

    result.theme =
        saved.theme === "dark" ? "dark" : "light";

    result.soundEnabled =
        saved.soundEnabled !== false;

    result.remindersEnabled =
        saved.remindersEnabled !== false;

    result.owned = Array.isArray(saved.owned)
        ? saved.owned.map(normalizeOutfit)
        : ["original"];

    result.owned = [...new Set([
        "original",
        ...result.owned
    ])].filter(id =>
        shopItems.some(item => item.id === id)
    );

    result.equipped = normalizeOutfit(
        saved.equipped || "original"
    );

    if (!result.owned.includes(result.equipped)) {
        result.equipped = "original";
    }

    result.tasks = Array.isArray(saved.tasks)
        ? saved.tasks
            .filter(task => task && typeof task === "object")
            .map(task => ({
                ...task,

                id: String(task.id || createId()),

                name: String(
                    task.name || task.title || "Untitled task"
                ),

                importance: clamp(
                    number(task.importance, 3),
                    1,
                    5
                ),

                duration: clamp(
                    number(task.duration, 25),
                    1,
                    720
                ),

                deadline: task.deadline || "",

                completed: Boolean(task.completed),

                focusSeconds: Math.max(
                    0,
                    number(task.focusSeconds)
                ),

                createdAt: task.createdAt || Date.now()
            }))
        : [];

    result.history = Array.isArray(saved.history)
        ? saved.history.filter(
            entry => entry && typeof entry === "object"
        )
        : [];

    /*
       The old reward system gave stars every 25 minutes.
       The new system gives one star per minute.

       Existing earned stars remain unchanged.
       Only the unfinished seconds are carried forward.
    */

    result.rewardSeconds = Math.max(
        0,
        number(saved.rewardSeconds)
    ) % 60;

    result.xpSeconds = Math.max(
        0,
        number(saved.xpSeconds)
    ) % 60;

    if (saved.rewardVersion !== 2) {
        result.freeStudyMinutes = 0;
        result.splitSessions = false;
        result.activeStudy = null;
    }

    result.rewardVersion = 2;

    result.freeStudyMinutes = clamp(
        number(result.freeStudyMinutes),
        0,
        720
    );

    result.focusMinutes = clamp(
        number(result.focusMinutes, 25),
        1,
        180
    );

    result.breakMinutes = clamp(
        number(result.breakMinutes, 5),
        0,
        60
    );

    return result;
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        return saved
            ? normalizeData(JSON.parse(saved))
            : defaultData();

    } catch (error) {
        console.warn("Could not load saved progress.", error);

        return defaultData();
    }
}

let data = loadData();

let currentPage = "home";
let taskFilter = "all";
let editingTaskId = null;

let currentEmotion = "normal";

let emotionTimeout = null;
let animationTimeout = null;
let toastTimeout = null;

let confirmCallback = null;
let plan = null;

let lastInteraction = Date.now();
let lastReminder = Date.now();

let timer = {
    mode: "focus",
    duration: 0,
    remaining: 0,
    running: false,
    paused: false,
    endTime: null,
    interval: null
};

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

    } catch (error) {
        console.warn("Could not save progress.", error);
    }
}


/* =========================================================
   4. WHIRL'S PERSONALITY AND EMOTIONS
   ========================================================= */

const messages = {
    shy: ["Oh! Thank you!", "Hehe..."],
    confused: ["Hmm, what shall we study?", "Which task comes next?"],
    normal: [
        "Ready when you are!",
        "What are we studying today?",
        "One task at a time.",
        "Small steps still count.",
        "Let's make a little progress today."
    ],

    happy: [
        "Hehe! Thank you!",
        "You're doing great!",
        "A little progress is still progress!",
        "Nice work!",
        "Study time!"
    ],

    excited: [
        "YIPPEE!",
        "Time for a tiny dance!",
        "Look at that progress!",
        "Achievement unlocked!",
        "We did it!"
    ],

    sleepy: [
        "Zzz...",
        "Time for a little rest.",
        "Remember to relax your eyes.",
        "A short break sounds nice.",
        "Rest is important too.",
        "Stretch a little and drink some water!"
    ],

    sad: [
        "Homework looking difficult?",
        "It's okay to try again.",
        "Maybe start with something small?",
        "Not every day has to be perfect."
    ],

    angry: [
        ">:( Too many pokes!",
        ">:( Hey! My buttons!",
        ">:( Tiny robot protest!",
        ">:( Personal space, please!"
    ],

    studying: [
        "Keep going! One step at a time.",
        "You've already made progress.",
        "Focus on the next little step.",
        "No need to rush.",
        "You've got this!",
        "Remember to relax your shoulders.",
        "Tiny progress adds up!",
        "Remember to drink water!",
        "You are studying for yourself, not just for stars!",
        "Whirl is cheering you on :)",
        "I'm watching you :) Just kidding!",
        "Don't forget why you started!",
        "Stay focused! One task at a time.",
        "Remember to rest your eyes!",
        "The stars are a bonus. Your learning matters most!"
    ],

    reminders: [
        "Homework time? Let's start with one minute!",
        "Ready for another little study session?",
        "How about finishing one small task?",
        "Have some homework? You can start whenever you're ready.",
        "Let's pick an easy task to begin with."
    ],

    paused: [
        "Paused! Continue whenever you're ready.",
        "Take your time.",
        "Need a moment? That's okay."
    ],

    finished: [
        "YIPPEE! Study session complete!",
        "Look at you making progress!",
        "Great work today!",
        "A tiny celebration is in order!"
    ]
};

const animationClasses = ["pixel-idle", "pixel-bounce", "pixel-shake"];

function updateRobot() {
    const image = $("robotImage");

    if (!image) return;

    /*
       If an emotion image is missing, use the normal
       image from the same outfit instead.
    */

    const paths = [...new Set([
        robotPath(data.equipped, currentEmotion),
        robotPath(data.equipped, "normal"),
        robotPath("original", currentEmotion),
        robotPath("original", "normal")
    ])];

    let index = 0;

    image.onerror = () => {
        index++;

        if (index < paths.length) {
            image.src = paths[index];
        } else {
            image.onerror = null;
        }
    };

    image.src = paths[0];

    image.alt = `Whirl feeling ${currentEmotion}`;
}

function speak(message) {
    text("whirlSpeech", message);
}

function animateRobot(animation = "pixel-idle") {
    const image = $("robotImage");
    if (!image) return;
    clearTimeout(animationTimeout);
    image.classList.remove(...animationClasses);
    void image.offsetWidth;
    image.classList.add(animation);
    animationTimeout = setTimeout(() => {
        image.classList.remove(...animationClasses);
    }, 350);
}

function restingEmotion() {
    if (timer.running && timer.mode === "focus") {
        return "happy";
    }

    if (timer.running && timer.mode === "break") {
        return "sleepy";
    }

    return "normal";
}

function setEmotion(
    emotion,
    message = "",
    duration = 4500,
    effect = true
) {
    if (Date.now() < angryUntil && emotion !== "angry") return;
    if (!ROBOT_FILES.original[emotion]) {
        emotion = "normal";
    }

    clearTimeout(emotionTimeout);

    currentEmotion = emotion;

    updateRobot();
    updateWhirlStatus();

    if (message) {
        speak(message);
    }

    if (effect && ["happy", "excited", "shy"].includes(emotion)) {
        animateRobot("pixel-bounce");
    } else if (effect && emotion === "angry") {
        animateRobot("pixel-shake");
    } else {
        animateRobot();
    }

    if (effect) {
        createEmotionEffects(emotion);
    }

    if (duration > 0) {
        emotionTimeout = setTimeout(() => {
            currentEmotion = restingEmotion();

            updateRobot();
            updateWhirlStatus();

            animateRobot();

        }, duration);
    }
}

function updateWhirlStatus() {
    text("happinessValue", `${data.happiness}%`);
    text("energyValue", `${data.energy}%`);

    width("happinessBar", data.happiness);
    width("energyBar", data.energy);

    const focus = plan && plan.totalSeconds > 0
        ? Math.floor(
            currentStudySeconds() /
            plan.totalSeconds * 100
        )
        : 0;

    text("focusValue", `${focus}%`);
    width("focusBar", focus);

    const moods = {
        normal: ["•ᴗ•", "Content"],
        happy: ["^ᴗ^", "Happy"],
        excited: ["✦", "Excited"],
        sleepy: ["zZ", "Sleepy"],
        sad: [":(", "A little sad"],
        angry: [">:(", "Grumpy"],
        shy: ["♡", "Shy"],
        confused: ["?", "Curious"]
    };

    const mood = moods[currentEmotion] || moods.normal;

    text("moodIcon", mood[0]);
    text("whirlMood", mood[1]);

    let status = "Ready to study";

    if (timer.running) {
        status = timer.mode === "focus"
            ? "Studying together"
            : "Taking a break";
    } else if (timer.paused) {
        status = "Study session paused";
    } else if (plan?.finished) {
        status = "Study session completed";
    }

    text("whirlStatus", status);
}

function petWhirl() {
    lastInteraction = Date.now();

    data.happiness = clamp(
        data.happiness + 5,
        0,
        100
    );

    const emotion = random(["happy", "shy"]);
    setEmotion(emotion, random(messages[emotion]));

    playSound("soft");
    saveData();
}

function playWhirl() {
    lastInteraction = Date.now();

    data.happiness = clamp(
        data.happiness + 8,
        0,
        100
    );

    setEmotion(
        "excited",
        random(messages.excited),
        5000
    );

    playSound("happy");
    saveData();
}

function restWhirl() {
    lastInteraction = Date.now();

    data.energy = clamp(
        data.energy + 15,
        0,
        100
    );

    setEmotion(
        "sleepy",
        random(messages.sleepy),
        6000
    );

    saveData();
}

function talkWhirl() {
    lastInteraction = Date.now();

    const emotion = timer.running
        ? random(["normal", "happy", "excited"])
        : random(["normal", "happy", "shy", "confused", "sleepy"]);

    const message = timer.running &&
        timer.mode === "focus"
        ? random(messages.studying)
        : random(messages[emotion]);

    setEmotion(emotion, message);
}

let clickCount = 0;
let lastClick = 0;
let angryUntil = 0;

// Drag Whirl using a mouse or touchscreen.
function enableRobotDragging() {
    const robot = $("robotImage");
    const room = $("studyRoom");
    const stage = robot.parentElement;
    const speech = $("whirlSpeech");
    let drag = null;
    let moved = false;

    // Store positions as fractions so they also work on small screens.
    function place(x, y) {
        x = clamp(x, 0, 1);
        y = clamp(y, 0, 1);
        stage.style.left = x * (room.clientWidth - stage.offsetWidth) + "px";
        stage.style.top = y * (room.clientHeight - stage.offsetHeight) + "px";
        stage.style.bottom = "auto";
        stage.style.transform = "none";
        speech.style.left = (stage.offsetLeft + stage.offsetWidth / 2) + "px";
        speech.style.top = Math.max(0, stage.offsetTop - speech.offsetHeight - 8) + "px";
        return { x, y };
    }

    function restorePosition() {
        if (room.clientWidth && room.clientHeight && data.robotPosition) {
            place(data.robotPosition.x, data.robotPosition.y);
        }
    }
    new ResizeObserver(restorePosition).observe(room);
    restorePosition();

    robot.addEventListener("pointerdown", event => {
        if (event.button !== 0 || drag) return;
        moved = false;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
            left: stage.offsetLeft - (stage.style.transform === "none" ? 0 : stage.offsetWidth / 2),
            top: stage.offsetTop };
        robot.setPointerCapture(event.pointerId);
    });
    robot.addEventListener("pointermove", event => {
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        moved = true;
        robot.classList.add("dragging");
        data.robotPosition = place(
            (drag.left + dx) / Math.max(1, room.clientWidth - stage.offsetWidth),
            (drag.top + dy) / Math.max(1, room.clientHeight - stage.offsetHeight)
        );
    });
    function finishDrag(event) {
        if (!drag || drag.id !== event.pointerId) return;
        drag = null;
        robot.classList.remove("dragging");
        if (moved) saveData();
    }
    robot.addEventListener("pointerup", finishDrag);
    robot.addEventListener("pointercancel", finishDrag);
    robot.addEventListener("lostpointercapture", finishDrag);
    robot.addEventListener("click", () => {
        if (!moved) clickWhirl();
        moved = false;
    });
}

function clickWhirl() {
    const now = Date.now();
    lastInteraction = now;
    if (now < angryUntil) return;

    clickCount = now - lastClick < 1800 ? clickCount + 1 : 1;
    lastClick = now;

    if (clickCount >= 5) {
        angryUntil = now + 4000;
        clickCount = 0;
        setEmotion("angry", random(messages.angry), 4000);
    } else if (clickCount === 1) {
        setEmotion(random(["happy", "shy"]), "Hi!", 2000);
    } else if (clickCount === 2) {
        setEmotion("excited", "Yippee!", 2000);
    } else {
        setEmotion("confused", "Hey!", 2000, false);
        animateRobot("pixel-shake");
    }
}


/* Spontaneous reactions during studying and idle time. */

let lastStudyMessage = 0;
let leftStudyTab = false;

function spontaneousReaction() {
    if (Date.now() < angryUntil || Date.now() - lastInteraction < 5000) return;
    if (
        document.hidden ||
        currentPage !== "home"
    ) {
        return;
    }

    if (timer.running && timer.mode === "focus") {
        if (!data.remindersEnabled || Date.now() - lastStudyMessage < 180000) return;
        lastStudyMessage = Date.now();
        const emotion = random([
            "happy",
            "normal",
            "happy",
            "excited"
        ]);

        setEmotion(
            emotion,
            random(messages.studying),
            4000,
            emotion === "excited"
        );

        return;
    }

    if (timer.running && timer.mode === "break") {
        setEmotion(
            "sleepy",
            random(messages.sleepy),
            4500
        );

        return;
    }

    if (timer.paused) {
        return;
    }

    const emotion = random([
        "normal",
        "happy",
        "shy",
        "confused",
        "sleepy"
    ]);

    setEmotion(
        emotion,
        random(messages[emotion]),
        3500
    );
}


/* Friendly reminders, without removing rewards or progress. */

function studyReminder() {
    if (Date.now() < angryUntil) return;
    if (
        !data.remindersEnabled ||
        document.hidden ||
        currentPage !== "home" ||
        timer.running ||
        timer.paused ||
        (plan?.started && !plan.finished)
    ) {
        return;
    }

    const now = Date.now();

    if (
        now - lastInteraction < 90000 ||
        now - lastReminder < 180000
    ) {
        return;
    }

    lastReminder = now;

    const task = recommendedTask();

    const message = task
        ? `Ready to work on "${task.name}"? Even one minute counts!`
        : random(messages.reminders);

    setEmotion("happy", message, 6000);

    text("whirlMessage", message);
}


/* =========================================================
   5. SMALL PIXEL EFFECTS

   The shapes themselves are drawn by focus.css.
   JavaScript creates and removes them.
   ========================================================= */

function createPixelEffect(type, offset = 0) {
    const room = $("studyRoom");
    const robot = $("robotImage");

    if (!room || !robot || document.hidden) {
        return;
    }

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        return;
    }

    const roomRect = room.getBoundingClientRect();
    const robotRect = robot.getBoundingClientRect();

    if (!roomRect.width || !robotRect.width) {
        return;
    }

    let layer = room.querySelector(".whirl-effects");

    if (!layer) {
        layer = document.createElement("div");

        layer.className = "whirl-effects";
        layer.setAttribute("aria-hidden", "true");

        room.appendChild(layer);
    }

    /*
       Limit the number of effects so repeated clicks
       cannot fill the whole room with particles.
    */

    if (layer.children.length >= 6) {
        layer.firstElementChild?.remove();
    }

    const effect = document.createElement("span");

    const classes = {
        heart: "pixel-heart",
        star: "pixel-star",
        sleep: "pixel-sleep-effect",
        tear: "pixel-tear",
        angry: "angry-effect"
    };

    effect.className =
        "floating-reaction " +
        (classes[type] || "pixel-star");

    if (type === "angry") {
        effect.textContent = ">:(";
    }

    const x = robotRect.left -
        roomRect.left +
        robotRect.width * 0.75 +
        offset;

    const y = robotRect.top -
        roomRect.top +
        robotRect.height * 0.24;

    effect.style.left = clamp(
        x,
        5,
        roomRect.width - 40
    ) + "px";

    effect.style.top = clamp(
        y,
        20,
        roomRect.height - 30
    ) + "px";

    layer.appendChild(effect);

    setTimeout(() => {
        effect.remove();
    }, 1900);
}

function createEmotionEffects(emotion) {
    switch (emotion) {
        case "shy":
        case "happy":
            createPixelEffect("heart");
            break;

        case "excited":
            createPixelEffect("star");

            break;

        case "sleepy":
            createPixelEffect("sleep");
            break;

        case "sad":
            createPixelEffect("tear");
            break;

        case "angry":
            createPixelEffect("angry");
            break;
    }
}


/* =========================================================
   6. SOUND EFFECTS

   Web Audio creates short sounds without external files.
   ========================================================= */

let audioContext = null;

function unlockAudio() {
    if (!data.soundEnabled) return;

    try {
        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }

    } catch (error) {
        console.warn("Audio unavailable.");
    }
}

function playSound(type = "soft") {
    if (!data.soundEnabled) return;

    unlockAudio();

    if (!audioContext) return;

    const sounds = {
        soft: [523],
        happy: [523, 659],
        complete: [523, 659, 784, 1047],
        break: [659, 523]
    };

    const notes = sounds[type] || sounds.soft;

    notes.forEach((frequency, index) => {
        const oscillator =
            audioContext.createOscillator();

        const gain =
            audioContext.createGain();

        const start =
            audioContext.currentTime + index * 0.13;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.001, start);

        gain.gain.exponentialRampToValueAtTime(
            0.06,
            start + 0.02
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            start + 0.15
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(start);
        oscillator.stop(start + 0.16);
    });
}


/* =========================================================
   7. PLAYER INFORMATION
   ========================================================= */

function updatePlayer() {
    const level = Math.floor(data.xp / 100) + 1;
    const levelXP = data.xp % 100;

    text("playerLevel", level);
    text("playerName", data.displayName);
    text("starCount", data.stars);

    text("xpText", `${levelXP} / 100 XP`);

    width("xpFill", levelXP);

    text("greeting", `Hello, ${data.displayName}!`);

    text(
        "todayDate",
        new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long"
        })
    );

    text(
        "soundIcon",
        data.soundEnabled ? "♪" : "×"
    );

    $("soundToggle")?.setAttribute(
        "aria-pressed",
        String(data.soundEnabled)
    );
}


/* =========================================================
   8. TASK PRIORITIZATION

   The algorithm calculates a score using:
   - Importance
   - Deadline urgency
   - Estimated remaining study time

   Higher scores are displayed first.
   ========================================================= */

function getTask(id) {
    return data.tasks.find(task => task.id === id);
}

function daysUntil(deadline) {
    if (!deadline) return Infinity;

    const target = new Date(deadline + "T00:00:00");
    const today = addDays(0);

    if (Number.isNaN(target.getTime())) {
        return Infinity;
    }

    /*
       UTC calendar dates avoid daylight-saving errors.
    */

    const a = Date.UTC(
        target.getFullYear(),
        target.getMonth(),
        target.getDate()
    );

    const b = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    return Math.round((a - b) / 86400000);
}

function priorityScore(task) {
    if (task.completed) return -1;

    let score = task.importance * 20;

    const days = daysUntil(task.deadline);

    if (days < 0) {
        score += 60;
    } else if (days === 0) {
        score += 50;
    } else if (days === 1) {
        score += 40;
    } else if (days <= 3) {
        score += 30;
    } else if (days <= 7) {
        score += 20;
    } else if (days <= 14) {
        score += 10;
    }

    const remainingMinutes = Math.max(
        0,
        task.duration - task.focusSeconds / 60
    );

    if (remainingMinutes <= 15) {
        score += 5;
    }

    return score;
}

function sortedTasks() {
    return [...data.tasks].sort((a, b) => {
        if (a.completed !== b.completed) {
            return Number(a.completed) -
                Number(b.completed);
        }

        const scoreDifference =
            priorityScore(b) - priorityScore(a);

        if (scoreDifference !== 0) {
            return scoreDifference;
        }

        return number(a.createdAt) -
            number(b.createdAt);
    });
}

function recommendedTask() {
    return sortedTasks().find(task => !task.completed);
}

function priorityLabel(task) {
    const score = priorityScore(task);

    if (task.completed) {
        return ["Completed", "low"];
    }

    if (score >= 110) {
        return ["Urgent", "urgent"];
    }

    if (score >= 80) {
        return ["High priority", "high"];
    }

    if (score >= 50) {
        return ["Medium priority", "medium"];
    }

    return ["Low priority", "low"];
}

function deadlineLabel(deadline) {
    if (!deadline) return "No deadline";

    const days = daysUntil(deadline);

    if (!Number.isFinite(days)) {
        return "No deadline";
    }

    if (days < 0) {
        return `${Math.abs(days)} day(s) overdue`;
    }

    if (days === 0) return "Due today";
    if (days === 1) return "Due tomorrow";

    return "Due " +
        new Date(deadline + "T00:00:00")
            .toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short"
            });
}

function taskHTML(task) {
    const [label, priorityClass] = priorityLabel(task);

    const progress = task.completed
        ? 100
        : clamp(
            task.focusSeconds /
            (task.duration * 60) * 100,
            0,
            100
        );

    const id = escapeHTML(task.id);

    return `
        <article class="task-row ${
            task.completed ? "completed" : ""
        }">

            <button
                type="button"
                class="task-check"
                data-action="complete-task"
                data-id="${id}"
                aria-label="${
                    task.completed
                        ? "Mark incomplete"
                        : "Mark complete"
                }"
                aria-pressed="${task.completed}">
                ${task.completed ? "✓" : ""}
            </button>

            <div class="task-info">

                <strong class="task-title">
                    ${escapeHTML(task.name)}
                </strong>

                <div class="task-meta">
                    <span>${escapeHTML(
                        deadlineLabel(task.deadline)
                    )}</span>

                    <span>${task.duration} min</span>

                    <span>
                        Importance ${task.importance}/5
                    </span>
                </div>

            </div>

            <span class="priority-badge ${priorityClass}">
                ${label}
            </span>

            <div class="task-actions">

                ${
                    task.completed
                        ? ""
                        : `
                            <button
                                data-action="study-task"
                                data-id="${id}">
                                Study
                            </button>
                        `
                }

                <button
                    data-action="edit-task"
                    data-id="${id}">
                    Edit
                </button>

                <button
                    data-action="delete-task"
                    data-id="${id}">
                    Delete
                </button>

            </div>

            <div class="task-progress">

                <div class="task-progress-track">
                    <div
                        class="task-progress-fill"
                        style="width:${progress}%">
                    </div>
                </div>

                <span>
                    ${formatMinutes(task.focusSeconds)}
                    studied
                </span>

            </div>

        </article>
    `;
}

function taskListHTML(tasks) {
    if (!tasks.length) {
        return `
            <div class="empty-state">
                <span>✦</span>
                <strong>No tasks here yet</strong>
                <p>Add a task whenever you're ready.</p>
            </div>
        `;
    }

    return tasks.map(taskHTML).join("");
}

function filteredTasks() {
    let tasks = sortedTasks();

    if (
        taskFilter === "pending" ||
        taskFilter === "active"
    ) {
        tasks = tasks.filter(task => !task.completed);
    }

    if (taskFilter === "completed") {
        tasks = tasks.filter(task => task.completed);
    }

    return tasks;
}

function renderTasks() {
    if ($("taskList")) {
        $("taskList").innerHTML =
            taskListHTML(filteredTasks());
    }

    if (currentPage === "tasks") {
        renderTasksPage();
    }
}

function updateRecommendation() {
    const task = recommendedTask();

    text(
        "recommendedTask",
        task ? task.name : "No pending tasks"
    );

    text(
        "recommendationReason",
        task
            ? `${deadlineLabel(task.deadline)} · Importance ${task.importance}/5`
            : "Add a task to receive a recommendation."
    );

    setDisabled("startRecommended", !task);
}


/* =========================================================
   9. TASK MANAGEMENT
   ========================================================= */


function setImportance(value) {
    const importance = clamp(
        number(value, 3),
        1,
        5
    );

    if ($("taskImportance")) {
        $("taskImportance").value = importance;
    }

    $$("[data-importance]").forEach(button => {
        const selected =
            number(button.dataset.importance) <= importance;

        button.classList.toggle("selected", selected);
        button.classList.toggle("active", selected);

        button.textContent = selected ? "★" : "☆";

        button.setAttribute(
            "aria-pressed",
            String(selected)
        );
    });

    const labels = [
        "Very low",
        "Low",
        "Medium",
        "High",
        "Very important"
    ];

    text("importanceLabel", labels[importance - 1]);
}

function setTaskDuration(value) {
    if ($("taskDuration")) {
        $("taskDuration").value = value;
    }

    $$("[data-duration]").forEach(button => {
        const selected =
            String(button.dataset.duration) === String(value);

        button.classList.toggle("selected", selected);
        button.classList.toggle("active", selected);

        button.setAttribute(
            "aria-pressed",
            String(selected)
        );
    });

    show("customDurationWrap", value === "custom");
}

function selectedDeadlineOption() {
    return document.querySelector(
        'input[name="deadlineOption"]:checked'
    )?.value || "none";
}

function selectDeadlineOption(value) {
    $$('input[name="deadlineOption"]').forEach(input => {
        input.checked = input.value === value;
    });

    updateDeadlinePreview();
}

function calculateDeadline() {
    const option = selectedDeadlineOption();

    if (option === "none") return "";
    if (option === "today") return dateKey(addDays(0));
    if (option === "tomorrow") return dateKey(addDays(1));
    if (option === "week") return dateKey(addDays(7));

    if (option !== "custom") {
        return "";
    }

    const day = number($("deadlineDay")?.value);
    const month = number($("deadlineMonth")?.value);

    if (
        !Number.isInteger(day) ||
        !Number.isInteger(month) ||
        day < 1 ||
        day > 31 ||
        month < 1 ||
        month > 12
    ) {
        return null;
    }

    /*
       Preserve an existing deadline when editing a task
       without changing its day or month.
    */

    const existing = getTask(editingTaskId);

    if (existing?.deadline) {
        const previous = new Date(
            existing.deadline + "T00:00:00"
        );

        if (
            previous.getDate() === day &&
            previous.getMonth() + 1 === month
        ) {
            return existing.deadline;
        }
    }

    const today = addDays(0);

    /*
       Search for the next valid date.
       This also supports February 29 in leap years.
    */

    for (
        let year = today.getFullYear();
        year <= today.getFullYear() + 8;
        year++
    ) {
        const date = new Date(year, month - 1, day);

        if (
            date.getMonth() === month - 1 &&
            date.getDate() === day &&
            date >= today
        ) {
            return dateKey(date);
        }
    }

    return null;
}

function updateDeadlinePreview() {
    show(
        "customDeadline",
        selectedDeadlineOption() === "custom"
    );

    const deadline = calculateDeadline();

    if (deadline === null) {
        text(
            "deadlinePreview",
            "Please choose a valid date."
        );

        return;
    }

    if ($("taskDeadline")) {
        $("taskDeadline").value = deadline;
    }

    text("deadlinePreview", deadlineLabel(deadline));
}

function openTaskModal(id = null) {
    editingTaskId = id;

    const task = getTask(id);

    $("taskForm")?.reset();

    show("taskFormError", false);

    text(
        "modalTitle",
        task ? "Edit your task" : "Add a task"
    );

    if ($("taskName")) {
        $("taskName").value = task?.name || "";
    }

    setImportance(task?.importance || 3);

    const duration = task?.duration || 25;

    const available = $$("[data-duration]").some(
        button => number(button.dataset.duration) === duration
    );

    if (available) {
        setTaskDuration(duration);
    } else {
        setTaskDuration("custom");

        if ($("customTaskDuration")) {
            $("customTaskDuration").value = duration;
        }
    }

    if (task?.deadline) {
        const date = new Date(
            task.deadline + "T00:00:00"
        );

        if ($("deadlineDay")) {
            $("deadlineDay").value = date.getDate();
        }

        if ($("deadlineMonth")) {
            $("deadlineMonth").value =
                date.getMonth() + 1;
        }

        selectDeadlineOption("custom");

    } else {
        selectDeadlineOption(
            task ? "none" : "tomorrow"
        );
    }

    show("taskModal");

    setTimeout(() => {
        $("taskName")?.focus();
    }, 50);
}

function closeTaskModal() {
    show("taskModal", false);
    editingTaskId = null;
}

function taskError(message) {
    text("taskFormError", message);
    show("taskFormError");
}

function saveTask(event) {
    event.preventDefault();

    const name = $("taskName")?.value.trim();

    if (!name) {
        taskError("Please enter a task name.");
        return;
    }

    const importance = clamp(
        number($("taskImportance")?.value, 3),
        1,
        5
    );

    const rawDuration = $("taskDuration")?.value;

    const duration = rawDuration === "custom"
        ? number($("customTaskDuration")?.value)
        : number(rawDuration);

    if (
        !Number.isInteger(duration) ||
        duration < 1 ||
        duration > 720
    ) {
        taskError(
            "Enter a study duration between 1 and 720 minutes."
        );

        return;
    }

    const deadline = calculateDeadline();

    if (deadline === null) {
        taskError("Please choose a valid deadline.");
        return;
    }

    const existing = getTask(editingTaskId);

    if (existing) {
        Object.assign(existing, {
            name,
            importance,
            duration,
            deadline
        });

    } else {
        data.tasks.push({
            id: createId(),
            name,
            importance,
            duration,
            deadline,
            completed: false,
            focusSeconds: 0,
            createdAt: Date.now()
        });
    }

    saveData();
    closeTaskModal();

    renderAll();

    if (!activePlan()) {
        buildStudyPlan();
    }

    toast(existing ? "Task updated!" : "Task added!");

    setEmotion(
        "happy",
        "Your study list is ready!"
    );
}

function completeTask(id) {
    const task = getTask(id);

    if (!task) return;

    if (
        activePlan() &&
        plan.taskId === id &&
        !task.completed
    ) {
        toast(
            "Finish or reset this study session first.",
            true
        );

        return;
    }

    task.completed = !task.completed;

    /*
       Completing a task does not award stars.
       Only recorded study time generates rewards.
    */

    saveData();
    renderAll();

    if (!activePlan()) {
        buildStudyPlan();
    }

    if (task.completed) {
        setEmotion(
            "excited",
            "Another task completed! Nice work!"
        );

        toast("Task completed!");

    } else {
        toast("Task marked incomplete.");
    }
}

function deleteTask(id) {
    const task = getTask(id);

    if (!task) return;

    if (activePlan() && plan.taskId === id) {
        toast(
            "Finish or reset the active session first.",
            true
        );

        return;
    }

    askConfirm(
        "Delete task?",
        `Remove "${task.name}" from your task list?`,
        () => {
            data.tasks = data.tasks.filter(
                item => item.id !== id
            );

            saveData();
            renderAll();

            if (!activePlan()) {
                buildStudyPlan();
            }

            toast("Task deleted.");
        }
    );
}


/* =========================================================
   10. CUSTOM STUDY PLANNER

   The user enters their own study duration.
   There is no mandatory 25-minute free-study timer.

   Session splitting is optional.
   ========================================================= */

function activePlan() {
    return Boolean(
        plan?.started && !plan.finished
    );
}

function splitCheckbox() {
    return $("splitSessions") ||
        $("enableSessions") ||
        $("useSessions") ||
        $("splitStudySessions") ||
        $("sessionSplitToggle") ||
        $("useStudySessions") ||
        document.querySelector(
            '.optional-session-box input[type="checkbox"]'
        );
}

function splitEnabled() {
    const checkbox = splitCheckbox();

    return checkbox
        ? checkbox.checked
        : data.splitSessions;
}

function updateTaskSelect() {
    const select = $("focusTaskSelect");

    if (!select) return;

    const selected = select.value;

    const tasks = sortedTasks().filter(
        task => !task.completed ||
            (activePlan() && plan.taskId === task.id)
    );

    select.innerHTML = `
        <option value="">
            Free study
        </option>
        ${tasks.map(task => `
            <option value="${escapeHTML(task.id)}">
                ${escapeHTML(task.name)}
            </option>
        `).join("")}
    `;

    const exists = Array.from(select.options).some(
        option => option.value === selected
    );

    select.value = exists ? selected : "";
}

function getTotalStudyMinutes() {
    const field = $("freeStudyDuration");

    const selectedTask = getTask(
        $("focusTaskSelect")?.value
    );

    let value = field?.value ?? "";

    if (value === "custom") {
        value = $("customFreeStudyDuration")?.value;
    }

    if (value === "estimate") {
        return selectedTask
            ? Math.max(
                1,
                Math.ceil(
                    selectedTask.duration -
                    selectedTask.focusSeconds / 60
                )
            )
            : 0;
    }

    if (String(value ?? "").trim() === "") {
        return 0;
    }

    const minutes = number(value);

    if (
        !Number.isInteger(minutes) ||
        minutes < 1 ||
        minutes > 720
    ) {
        return 0;
    }

    return minutes;
}

function getFocusMinutes() {
    let value = $("focusDuration")?.value;

    if (value === "custom") {
        value = $("customFocusDuration")?.value;
    }

    return clamp(
        Math.floor(number(value, 25)),
        1,
        180
    );
}

function getBreakMinutes() {
    return clamp(
        Math.floor(
            number($("breakDuration")?.value, 5)
        ),
        0,
        60
    );
}

function preparePlannerFields() {
    const field = $("freeStudyDuration");

    /*
       Compatibility with older HTML versions:
       replace the old fixed-duration dropdown with
       a numeric input if it is still present.
    */

    if (field?.tagName === "SELECT") {
        const input = document.createElement("input");

        input.id = field.id;
        input.className = field.className;
        input.type = "number";
        input.min = "1";
        input.max = "720";
        input.step = "1";

        input.placeholder = "Enter study minutes";

        field.replaceWith(input);
    }

    if ($("freeStudyDuration")) {
        $("freeStudyDuration").min = "1";
        $("freeStudyDuration").max = "720";
        $("freeStudyDuration").step = "1";

        $("freeStudyDuration").value =
            data.freeStudyMinutes > 0
                ? data.freeStudyMinutes
                : "";
    }

    /*
       Add a session checkbox only if the HTML
       does not already contain one.
    */

    if (!splitCheckbox() && $("focusDuration")) {
        const group =
            $("focusDuration").closest(".form-group");

        if (group) {
            const wrapper = document.createElement("div");

            wrapper.className = "optional-session-box";

            wrapper.innerHTML = `
                <label class="checkbox-label">
                    <input
                        type="checkbox"
                        id="splitSessions">
                    Split study into sessions
                </label>

                <p class="field-hint">
                    Optional study sessions with breaks.
                </p>
            `;

            group.before(wrapper);
        }
    }

    if (splitCheckbox()) {
        splitCheckbox().checked =
            Boolean(data.splitSessions);
    }

    const focusField = $("focusDuration");

    if (focusField?.tagName === "SELECT") {
        [1, 5, 10, 15, 20, 25, 30, 45, 60, 90, 120]
            .forEach(minutes => {
                const exists = Array.from(
                    focusField.options
                ).some(option =>
                    option.value === String(minutes)
                );

                if (!exists) {
                    focusField.add(
                        new Option(
                            `${minutes} min`,
                            String(minutes)
                        )
                    );
                }
            });
    }

    if (focusField) {
        focusField.value = String(data.focusMinutes);

        if (!focusField.value) {
            focusField.value = "custom";

            if ($("customFocusDuration")) {
                $("customFocusDuration").value =
                    data.focusMinutes;
            }
        }
    }

    if ($("breakDuration")) {
        $("breakDuration").value =
            String(data.breakMinutes);

        if (!$("breakDuration").value) {
            $("breakDuration").value = "5";
        }
    }
}

function updatePlannerInputs() {
    const selectedTask = getTask(
        $("focusTaskSelect")?.value
    );

    const splitting = splitEnabled();

    show("freeStudyWrap", true);

    show(
        "customFreeStudyWrap",
        $("freeStudyDuration")?.value === "custom"
    );

    const settings = document.querySelector(
        ".session-settings"
    );

    if (settings) {
        settings.hidden = !splitting;

        settings.classList.toggle(
            "hidden",
            !splitting
        );

    } else {
        const group =
            $("focusDuration")?.closest(".form-group");

        if (group) {
            group.hidden = !splitting;
        }
    }

    show(
        "customFocusWrap",
        splitting &&
        $("focusDuration")?.value === "custom"
    );

    if (selectedTask) {
        const remaining = Math.max(
            0,
            selectedTask.duration * 60 -
            selectedTask.focusSeconds
        );

        text(
            "estimatedStudyTime",
            formatMinutes(remaining)
        );

        text(
            "studyEstimateHint",
            "Choose how long you want to study this task."
        );

    } else {
        text(
            "estimatedStudyTime",
            getTotalStudyMinutes()
                ? `${getTotalStudyMinutes()} min`
                : "Your choice"
        );

        text(
            "studyEstimateHint",
            "Enter any study duration from 1 minute."
        );
    }
}

function splitStudyTime(totalSeconds, sessionSeconds) {
    const sessions = [];

    let remaining = totalSeconds;

    sessionSeconds = Math.max(60, sessionSeconds);

    while (remaining > 0) {
        const length = Math.min(
            remaining,
            sessionSeconds
        );

        sessions.push(length);
        remaining -= length;
    }

    return sessions;
}

function lockPlanner(locked) {
    [
        "focusTaskSelect",
        "freeStudyDuration",
        "customFreeStudyDuration",
        "focusDuration",
        "customFocusDuration",
        "breakDuration"
    ].forEach(id => {
        setDisabled(id, locked);
    });

    if (splitCheckbox()) {
        splitCheckbox().disabled = locked;
    }
}

function buildStudyPlan() {
    if (activePlan() || timer.running) return;

    stopInterval();

    updatePlannerInputs();

    const minutes = getTotalStudyMinutes();

    const totalSeconds = minutes * 60;

    const splitting = splitEnabled();

    const sessionSeconds = splitting
        ? getFocusMinutes() * 60
        : totalSeconds;

    const breakSeconds = getBreakMinutes() * 60;

    const sessions = totalSeconds > 0
        ? splitStudyTime(
            totalSeconds,
            sessionSeconds
        )
        : [];

    plan = {
        id: createId(),

        taskId: $("focusTaskSelect")?.value || "",

        totalSeconds,
        sessionSeconds,
        breakSeconds,

        sessions,
        index: 0,

        completedSeconds: 0,
        completedSessions: 0,

        started: false,
        finished: false,

        awaitingBreak: false,
        awaitingNext: false,

        endedEarly: false
    };

    timer.mode = "focus";
    timer.duration = sessions[0] || 0;
    timer.remaining = timer.duration;

    timer.running = false;
    timer.paused = false;
    timer.endTime = null;

    data.freeStudyMinutes = minutes;
    data.focusMinutes = getFocusMinutes();
    data.breakMinutes = getBreakMinutes();
    data.splitSessions = splitting;

    data.activeStudy = null;

    lockPlanner(false);

    saveData();
    renderPlan();
    updateTimerDisplay();
}

function renderPlan() {
    if (!plan) return;

    const count = plan.sessions.length;

    const breakTotal = Math.max(
        0,
        count - 1
    ) * plan.breakSeconds;

    text(
        "planStudyTime",
        formatMinutes(plan.totalSeconds)
    );

    text("planSessionCount", count);

    text(
        "planBreakTime",
        formatMinutes(breakTotal)
    );

    text(
        "planTotalTime",
        formatMinutes(
            plan.totalSeconds + breakTotal
        )
    );

    text(
        "potentialReward",
        `${Math.floor(plan.totalSeconds / 60)} stars`
    );

    const timeline = $("planTimeline");

    if (!timeline) return;

    if (!count) {
        timeline.innerHTML = `
            <p class="field-hint">
                Enter your study duration to create a plan.
            </p>
        `;

        return;
    }

    const steps = [];

    plan.sessions.forEach((seconds, index) => {
        const completed =
            index < plan.completedSessions;

        const active =
            index === plan.index &&
            !plan.finished &&
            !plan.awaitingBreak &&
            timer.mode === "focus";

        steps.push(`
            <div class="plan-step study-step
                ${completed ? "completed" : ""}
                ${active ? "active" : ""}">

                <strong>
                    ${formatMinutes(seconds)}
                </strong>

                <span>Study ${index + 1}</span>

            </div>
        `);

        if (index < count - 1) {
            const breakActive =
                index === plan.index &&
                timer.mode === "break" &&
                !plan.finished;

            steps.push(`
                <div class="plan-step break-step
                    ${index < plan.index ? "completed" : ""}
                    ${breakActive ? "active" : ""}">

                    <strong>
                        ${formatMinutes(plan.breakSeconds)}
                    </strong>

                    <span>Break</span>

                </div>
            `);
        }
    });

    timeline.innerHTML = steps.join("");
}


/* =========================================================
   11. TIMER

   The countdown uses a real end timestamp.

   This is more accurate than subtracting one second
   every time setInterval runs, especially when
   the browser tab is inactive.
   ========================================================= */

function stopInterval() {
    if (timer.interval !== null) {
        clearInterval(timer.interval);
    }

    timer.interval = null;
}

function remainingSeconds() {
    if (
        timer.running &&
        timer.endTime !== null
    ) {
        return Math.max(
            0,
            Math.ceil(
                (timer.endTime - Date.now()) / 1000
            )
        );
    }

    return Math.max(0, timer.remaining);
}

function currentElapsedSeconds() {
    return clamp(
        timer.duration - remainingSeconds(),
        0,
        timer.duration
    );
}

function currentStudySeconds() {
    if (!plan) return 0;

    let seconds = plan.completedSeconds;

    if (
        plan.started &&
        !plan.finished &&
        !plan.awaitingBreak &&
        timer.mode === "focus"
    ) {
        seconds += currentElapsedSeconds();
    }

    return Math.min(seconds, plan.totalSeconds);
}

function persistTimer() {
    if (!activePlan()) {
        data.activeStudy = null;
        saveData();
        return;
    }

    data.activeStudy = {
        plan: {
            ...plan,
            sessions: [...plan.sessions]
        },

        timer: {
            mode: timer.mode,
            duration: timer.duration,
            remaining: remainingSeconds(),
            running: timer.running,
            paused: timer.paused,
            endTime: timer.endTime
        }
    };

    saveData();
}

function restoreTimer() {
    const saved = data.activeStudy;

    if (
        !saved?.plan ||
        !saved?.timer ||
        !Array.isArray(saved.plan.sessions) ||
        !saved.plan.started ||
        saved.plan.finished
    ) {
        return false;
    }

    const savedPlan = saved.plan;
    const savedTimer = saved.timer;

    if (
        !savedPlan.sessions.length ||
        savedPlan.sessions.some(
            seconds =>
                !Number.isFinite(seconds) ||
                seconds <= 0
        ) ||
        !Number.isInteger(savedPlan.index) ||
        savedPlan.index < 0 ||
        savedPlan.index >= savedPlan.sessions.length ||
        !Number.isFinite(savedTimer.duration) ||
        savedTimer.duration <= 0
    ) {
        data.activeStudy = null;
        saveData();
        return false;
    }

    plan = {
        ...savedPlan
    };

    timer = {
        ...savedTimer,
        interval: null
    };

    /*
       Restore an interrupted session as paused.
       Time spent away after closing the page is not
       automatically counted as study time.
    */

    timer.remaining = clamp(
        number(savedTimer.remaining),
        0,
        timer.duration
    );

    timer.running = false;

    timer.paused =
        !plan.awaitingBreak &&
        timer.remaining < timer.duration &&
        timer.remaining > 0;

    timer.endTime = null;

    if ($("focusTaskSelect")) {
        $("focusTaskSelect").value =
            plan.taskId || "";
    }

    if ($("freeStudyDuration")) {
        $("freeStudyDuration").value =
            plan.totalSeconds / 60;
    }

    lockPlanner(true);

    renderPlan();
    updateTimerDisplay();

    if (
        timer.remaining === 0 &&
        !plan.awaitingBreak
    ) {
        if (timer.mode === "focus") {
            completeStudySession();
        } else {
            completeBreak();
        }
    }

    persistTimer();

    return true;
}

function updateTimerDisplay() {
    const remaining = remainingSeconds();

    text("timerDisplay", formatTime(remaining));

    const progress = timer.duration > 0
        ? (timer.duration - remaining) /
            timer.duration * 100
        : 0;

    width("timerProgressFill", progress);

    const studySeconds = currentStudySeconds();

    const total = plan?.totalSeconds || 0;

    const studyProgress = total > 0
        ? studySeconds / total * 100
        : 0;

    width("studyPlanProgress", studyProgress);

    text(
        "remainingStudyTime",
        formatMinutes(
            Math.max(0, total - studySeconds)
        )
    );

    const isBreak = timer.mode === "break";

    $("timerBox")?.classList.toggle(
        "break-mode",
        isBreak
    );

    $("focusModeButton")?.classList.toggle(
        "active",
        !isBreak
    );

    $("breakModeButton")?.classList.toggle(
        "active",
        isBreak
    );

    $("focusModeButton")?.setAttribute(
        "aria-pressed",
        String(!isBreak)
    );

    $("breakModeButton")?.setAttribute(
        "aria-pressed",
        String(isBreak)
    );

    text(
        "timerModeLabel",
        isBreak ? "BREAK TIME" : "FOCUS TIME"
    );

    const task = getTask(plan?.taskId);

    text(
        "timerTask",
        isBreak
            ? "Time to rest"
            : task?.name || "Free study"
    );

    const count = plan?.sessions.length || 0;

    text(
        "sessionNumber",
        count
            ? `Session ${plan.index + 1} of ${count}`
            : "Choose study duration"
    );

    let next = "";

    if (plan?.finished) {
        next = "Study plan completed!";
    } else if (plan?.awaitingBreak) {
        next = "Your next break is ready.";
    } else if (isBreak) {
        next = "Relax before your next session.";
    } else if (count > plan?.index + 1) {
        next =
            `Next: ${formatMinutes(plan.breakSeconds)} break`;
    } else if (count) {
        next = "No break after the final session.";
    }

    text("nextSessionInfo", next);

    let startLabel = "Start";

    if (timer.running) {
        startLabel = isBreak ? "Resting..." : "Studying...";
    } else if (timer.paused) {
        startLabel = "Resume";
    } else if (plan?.awaitingBreak) {
        startLabel = "Start break";
    } else if (plan?.awaitingNext) {
        startLabel = "Next session";
    } else if (plan?.finished) {
        startLabel = "Study again";
    }

    text("timerStart", startLabel);

    const canStart = Boolean(
        timer.duration > 0 ||
        plan?.awaitingBreak ||
        plan?.finished
    );

    setDisabled(
        "timerStart",
        timer.running || !canStart
    );

    setDisabled(
        "timerPause",
        !timer.running
    );

    setDisabled(
        "finishStudy",
        !activePlan()
    );

    text("startBreak", plan?.breakSeconds === 0 ? "Next study session" : "Take a break");
    setDisabled(
        "startBreak",
        timer.running ||
        timer.paused ||
        isBreak ||
        !plan?.awaitingBreak
    );

    setDisabled(
        "focusModeButton",
        timer.running ||
        timer.paused ||
        Boolean(plan?.awaitingBreak)
    );

    setDisabled(
        "breakModeButton",
        timer.running ||
        timer.paused ||
        !plan?.awaitingBreak
    );

    let hint = "Enter your study duration to begin.";

    if (timer.running && isBreak) {
        hint = "Enjoy your break. Your next session will be ready afterwards.";

    } else if (timer.running) {
        hint = "Focus on your task. Every full minute earns a star and XP.";

    } else if (timer.paused) {
        hint = "Your remaining time is saved. Resume when ready.";

    } else if (plan?.awaitingBreak) {
        hint = "Session complete! Start your break when ready.";

    } else if (plan?.awaitingNext) {
        hint = "Break finished! Start your next study session.";

    } else if (plan?.finished) {
        hint = "Your recorded study time and rewards have been saved.";

    } else if (timer.duration > 0) {
        hint = "Your study timer is ready.";
    }

    text("timerHint", hint);

    const potentialStars = isBreak
        ? 0
        : Math.floor(
            (timer.duration + data.rewardSeconds) / 60
        );

    text(
        "sessionReward",
        isBreak
            ? "Breaks do not earn study rewards."
            : `Potential reward: ${potentialStars} stars · ${Math.floor(timer.duration / 60)} XP`
    );

    text(
        "roomModeBadge",
        timer.running
            ? isBreak
                ? "BREAK TIME"
                : "STUDY MODE"
            : timer.paused
                ? "PAUSED"
                : "COZY MODE"
    );

    document.title = timer.running
        ? `${formatTime(remaining)} · Focus First`
        : "Focus First";

    updateWhirlStatus();
}

function startTimer() {
    unlockAudio();

    lastInteraction = Date.now();

    if (timer.running) return;

    if (plan?.awaitingBreak) {
        startBreak();
        return;
    }

    if (plan?.finished) {
        buildStudyPlan();
    }

    if (!plan || timer.duration <= 0) {
        buildStudyPlan();
    }

    if (!plan?.totalSeconds || timer.duration <= 0) {
        toast(
            "Enter a study duration of at least one minute.",
            true
        );

        return;
    }

    if (timer.remaining <= 0) {
        return;
    }

    plan.started = true;
    plan.awaitingNext = false;

    timer.running = true;
    timer.paused = false;

    timer.endTime =
        Date.now() + timer.remaining * 1000;

    lockPlanner(true);

    stopInterval();

    timer.interval = setInterval(
        tickTimer,
        200
    );

    if (timer.mode === "focus") {
        setEmotion(
            "happy",
            "Study time! Let's focus on one thing.",
            4000
        );
    } else {
        setEmotion(
            "sleepy",
            "Enjoy your little break.",
            4000
        );
    }

    persistTimer();
    renderPlan();
    updateTimerDisplay();
}

let lastTimerSave = 0;

function tickTimer() {
    if (!timer.running) return;

    timer.remaining = remainingSeconds();

    if (timer.remaining <= 0) {
        stopInterval();

        timer.running = false;
        timer.paused = false;
        timer.endTime = null;
        timer.remaining = 0;

        if (timer.mode === "focus") {
            completeStudySession();
        } else {
            completeBreak();
        }

        return;
    }

    /*
       Save a checkpoint every five seconds,
       rather than writing to localStorage
       five times per second.
    */

    if (Date.now() - lastTimerSave >= 5000) {
        lastTimerSave = Date.now();
        persistTimer();
    }

    updateTimerDisplay();
}

function pauseTimer() {
    if (!timer.running) return;

    timer.remaining = remainingSeconds();

    if (timer.remaining <= 0) {
        tickTimer();
        return;
    }

    stopInterval();

    timer.running = false;
    timer.paused = true;
    timer.endTime = null;

    persistTimer();

    setEmotion(
        "normal",
        random(messages.paused),
        3500,
        false
    );

    updateTimerDisplay();
}

function resetTimer() {
    const reset = () => {
        stopInterval();

        timer.running = false;
        timer.paused = false;
        timer.endTime = null;

        if (plan) {
            plan.started = false;
            plan.finished = true;
        }

        data.activeStudy = null;

        lockPlanner(false);
        buildStudyPlan();

        setEmotion(
            "normal",
            "Timer reset. Ready whenever you are.",
            3000,
            false
        );

        toast("Timer reset.");
    };

    if (activePlan()) {
        askConfirm(
            "Reset study timer?",
            "Unrecorded time in the current session will be discarded. Previously earned stars and XP will stay saved.",
            reset
        );

    } else {
        reset();
    }
}


/* =========================================================
   12. STARS AND XP

   Every full recorded minute earns:
   - 1 star
   - 1 XP

   Leftover seconds carry over to the next session.
   Breaks do not generate rewards.
   ========================================================= */

function recordStudy(seconds, taskId) {
    seconds = Math.max(
        0,
        Math.floor(seconds)
    );

    if (seconds === 0) {
        return {
            seconds: 0,
            stars: 0,
            xp: 0
        };
    }

    data.totalFocusSeconds += seconds;

    data.rewardSeconds += seconds;
    data.xpSeconds += seconds;

    const stars = Math.floor(
        data.rewardSeconds / 60
    );

    const xp = Math.floor(
        data.xpSeconds / 60
    );

    data.rewardSeconds %= 60;
    data.xpSeconds %= 60;

    data.stars += stars;
    data.xp += xp;

    const task = getTask(taskId);

    if (task) {
        task.focusSeconds += seconds;
    }

    data.history.push({
        id: createId(),

        date: dateKey(),

        timestamp: Date.now(),

        seconds,

        taskId: taskId || "",

        taskName: task?.name || "Free study",

        stars,
        xp
    });

    data.happiness = clamp(
        data.happiness + 3,
        0,
        100
    );

    return {
        seconds,
        stars,
        xp
    };
}

function completeStudySession() {
    if (
        !activePlan() ||
        plan.awaitingBreak ||
        timer.mode !== "focus"
    ) {
        return;
    }

    stopInterval();

    timer.running = false;
    timer.paused = false;
    timer.endTime = null;
    timer.remaining = 0;

    const seconds = Math.min(
        timer.duration,
        plan.totalSeconds - plan.completedSeconds
    );

    const result = recordStudy(
        seconds,
        plan.taskId
    );

    plan.completedSeconds += seconds;
    plan.completedSessions++;

    const finished =
        plan.index >= plan.sessions.length - 1 ||
        plan.completedSeconds >= plan.totalSeconds;

    if (finished) {
        plan.finished = true;
        plan.awaitingBreak = false;
        plan.awaitingNext = false;

        lockPlanner(false);

    } else {
        plan.awaitingBreak = true;
    }

    /*
       Save the reward and updated session state together.
       This prevents the same completed session from
       being restored as an unfinished session.
    */

    persistTimer();

    renderAll();
    renderPlan();
    updateTimerDisplay();

    playSound("complete");

    setEmotion(
        "excited",
        result.stars > 0
            ? `YIPPEE! You earned ${result.stars} star${result.stars === 1 ? "" : "s"}!`
            : "Great work! Your study time is saved.",
        6000
    );

    showSessionResult(result, finished);
}


/* =========================================================
   BREAK MANAGEMENT

   Breaks only occur between study sessions.
   The final study session has no mandatory break.
   ========================================================= */

function startBreak() {
    if (
        timer.running ||
        !activePlan() ||
        !plan.awaitingBreak
    ) {
        return;
    }

    show("sessionModal", false);

    if (plan.breakSeconds === 0) {
        prepareNextSession();
        startTimer();
        return;
    }

    plan.awaitingBreak = false;

    timer.mode = "break";
    timer.duration = plan.breakSeconds;
    timer.remaining = timer.duration;

    timer.running = false;
    timer.paused = false;
    timer.endTime = null;

    startTimer();

    playSound("break");
}

function completeBreak() {
    if (!activePlan() || timer.mode !== "break") {
        return;
    }

    stopInterval();

    timer.running = false;
    timer.paused = false;
    timer.endTime = null;

    data.energy = clamp(
        data.energy + 10,
        0,
        100
    );

    prepareNextSession();

    playSound("happy");

    setEmotion(
        "happy",
        "Break finished! Ready for the next session?",
        5000
    );

    toast("Break complete. Your next session is ready.");
}

function prepareNextSession() {
    if (!plan || plan.finished) return;

    plan.index++;

    if (plan.index >= plan.sessions.length) {
        plan.finished = true;

        lockPlanner(false);
        persistTimer();

        renderPlan();
        updateTimerDisplay();

        return;
    }

    plan.awaitingBreak = false;
    plan.awaitingNext = true;

    timer.mode = "focus";
    timer.duration = plan.sessions[plan.index];
    timer.remaining = timer.duration;

    timer.running = false;
    timer.paused = false;
    timer.endTime = null;

    persistTimer();

    renderPlan();
    updateTimerDisplay();
}

function chooseFocusMode() {
    if (
        timer.running ||
        timer.paused ||
        plan?.awaitingBreak
    ) {
        return;
    }

    if (!activePlan()) {
        buildStudyPlan();
    }
}

function chooseBreakMode() {
    if (plan?.awaitingBreak) {
        startBreak();
    } else {
        toast(
            "A break becomes available between study sessions."
        );
    }
}

function finishStudy() {
    if (!activePlan()) return;

    /*
       Pause first so the recorded time cannot change
       while the confirmation dialog is open.
    */

    if (timer.running) {
        pauseTimer();
    }

    if (!activePlan()) return;

    askConfirm(
        "Finish studying?",
        "Your completed study time will be saved, including any full minutes from this unfinished session.",
        () => {
            if (!activePlan()) return;

            stopInterval();

            let seconds = 0;

            if (
                timer.mode === "focus" &&
                !plan.awaitingBreak
            ) {
                seconds = currentElapsedSeconds();
            }

            const result = recordStudy(
                seconds,
                plan.taskId
            );

            plan.completedSeconds += seconds;

            plan.endedEarly =
                plan.completedSeconds < plan.totalSeconds;

            plan.finished = true;
            plan.awaitingBreak = false;
            plan.awaitingNext = false;

            timer.running = false;
            timer.paused = false;
            timer.endTime = null;

            lockPlanner(false);

            persistTimer();

            renderAll();
            renderPlan();
            updateTimerDisplay();

            if (result.seconds > 0) {
                playSound("complete");

                setEmotion(
                    "excited",
                    "Nice work! Your progress is saved."
                );

            } else {
                setEmotion(
                    "normal",
                    "Your study plan has ended."
                );
            }

            showSessionResult(result, true);
        }
    );
}


/* =========================================================
   13. SESSION RESULTS
   ========================================================= */

function showSessionResult(result, finished) {
    text(
        "sessionTitle",
        finished
            ? "Study complete!"
            : "Session complete!"
    );

    text(
        "sessionMessage",
        result.stars > 0
            ? "Your study rewards have been added!"
            : "Your study time has been saved."
    );

    text(
        "earnedFocusTime",
        result.seconds >= 60
            ? formatMinutes(result.seconds)
            : `${result.seconds} sec`
    );

    text("earnedStars", `+${result.stars}`);
    text("earnedXP", `+${result.xp}`);

    text(
        "completedSessionInfo",
        `${formatMinutes(plan.completedSeconds)} studied in total`
    );

    text(
        "sessionRemainingInfo",
        finished
            ? "Your progress is saved."
            : `${formatMinutes(
                plan.totalSeconds -
                plan.completedSeconds
            )} remaining`
    );

    show("sessionStartBreak", !finished);
    text("sessionStartBreak", plan.breakSeconds === 0 ? "Next study session" : "Start break");

    text(
        "closeSessionModal",
        finished ? "Done" : "Continue later"
    );

    show("sessionModal");
}


/* =========================================================
   14. STATISTICS

   Statistics are calculated from the study history.
   ========================================================= */

function historySeconds(entry) {
    if (entry.seconds !== undefined) {
        return Math.max(
            0,
            number(entry.seconds)
        );
    }

    return Math.max(
        0,
        number(entry.minutes) * 60
    );
}

function historyDate(entry) {
    if (entry.date) {
        return String(entry.date).slice(0, 10);
    }

    if (entry.timestamp) {
        const date = new Date(entry.timestamp);

        if (!Number.isNaN(date.getTime())) {
            return dateKey(date);
        }
    }

    return "";
}

function todayHistory() {
    return data.history.filter(
        entry => historyDate(entry) === dateKey()
    );
}

function totalSeconds(entries) {
    return entries.reduce(
        (sum, entry) =>
            sum + historySeconds(entry),
        0
    );
}

function updateProgress() {
    const completed = data.tasks.filter(
        task => task.completed
    ).length;

    const total = data.tasks.length;

    text("progressCount", `${completed} / ${total}`);

    width(
        "progressFill",
        total > 0 ? completed / total * 100 : 0
    );

    const today = todayHistory();

    text(
        "todayFocus",
        formatMinutes(totalSeconds(today))
    );

    text("todaySessions", today.length);
}

function weeklyData() {
    return Array.from({ length: 7 }, (_, index) => {
        const date = addDays(index - 6);

        const key = dateKey(date);

        const entries = data.history.filter(
            entry => historyDate(entry) === key
        );

        return {
            key,

            label: date.toLocaleDateString(
                "en-GB",
                { weekday: "short" }
            ),

            seconds: totalSeconds(entries)
        };
    });
}

function weeklyChartHTML() {
    const days = weeklyData();

    const maximum = Math.max(
        60,
        ...days.map(day => day.seconds)
    );

    return days.map(day => `
        <div class="chart-column">

            <span class="chart-value">
                ${Math.floor(day.seconds / 60)}m
            </span>

            <div class="chart-bar-track">

                <div
                    class="chart-bar"
                    style="
                        height:${day.seconds / maximum * 100}%;
                        min-height:${day.seconds ? 3 : 0}px;
                    "
                    title="${formatMinutes(day.seconds)}">
                </div>

            </div>

            <span class="chart-label">
                ${day.label}
            </span>

        </div>
    `).join("");
}

function renderWeeklyChart() {
    if ($("weeklyChart")) {
        $("weeklyChart").innerHTML =
            weeklyChartHTML();
    }

    const total = weeklyData().reduce(
        (sum, day) => sum + day.seconds,
        0
    );

    text("weeklyFocus", formatMinutes(total));
}

function renderStatsPage() {
    const panel = $("pagePanel");

    if (!panel) return;

    const completed = data.tasks.filter(
        task => task.completed
    ).length;

    const earnedStars = data.history.reduce(
        (sum, entry) => sum + number(entry.stars),
        0
    );

    const history = [...data.history]
        .reverse()
        .slice(0, 30);

    panel.innerHTML = `
        <div class="page-header">

            <div>
                <h1>Your statistics</h1>
                <p>Every little step counts.</p>
            </div>

        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <span>Total study time</span>
                <strong>
                    ${formatMinutes(data.totalFocusSeconds)}
                </strong>
            </div>

            <div class="stat-card">
                <span>Recorded sessions</span>
                <strong>${data.history.length}</strong>
            </div>

            <div class="stat-card">
                <span>Completed tasks</span>
                <strong>${completed}</strong>
            </div>

            <div class="stat-card">
                <span>Stars earned in history</span>
                <strong>${earnedStars}</strong>
            </div>

            <div class="stat-card">
                <span>Total XP</span>
                <strong>${data.xp}</strong>
            </div>

            <div class="stat-card">
                <span>Current level</span>
                <strong>
                    ${Math.floor(data.xp / 100) + 1}
                </strong>
            </div>

        </div>

        <section class="card chart-card">

            <h2>Last seven days</h2>

            <div class="weekly-chart">
                ${weeklyChartHTML()}
            </div>

        </section>

        <section class="card history-card">

            <h2>Study history</h2>

            <div class="history-list">

                ${
                    history.length
                        ? history.map(entry => `
                            <div class="history-row">

                                <div>

                                    <strong>
                                        ${escapeHTML(
                                            entry.taskName ||
                                            "Free study"
                                        )}
                                    </strong>

                                    <small>
                                        ${escapeHTML(
                                            historyDate(entry)
                                        )}
                                    </small>

                                </div>

                                <span>
                                    ${formatMinutes(
                                        historySeconds(entry)
                                    )}
                                </span>

                                <span class="history-reward">
                                    +${number(entry.stars)} ★
                                    · +${number(entry.xp)} XP
                                </span>

                            </div>
                        `).join("")
                        : `
                            <div class="empty-state">
                                No study sessions recorded yet.
                            </div>
                        `
                }

            </div>

        </section>
    `;
}


/* =========================================================
   15. NAVIGATION AND WARDROBE
   ========================================================= */

function navigate(page) {
    const aliases = {
        wardrobe: "shop",
        profile: "settings",
        statistics: "stats"
    };

    page = aliases[page] || page;

    if (
        !["home", "tasks", "shop", "stats", "settings"]
            .includes(page)
    ) {
        page = "home";
    }

    currentPage = page;
    lastInteraction = Date.now();

    show("homePage", page === "home");
    show("pagePanel", page !== "home");

    $$("[data-page]").forEach(button => {
        const target =
            aliases[button.dataset.page] ||
            button.dataset.page;

        const selected = target === page;

        button.classList.toggle("active", selected);

        if (button.classList.contains("nav-link")) {
            if (selected) {
                button.setAttribute(
                    "aria-current",
                    "page"
                );
            } else {
                button.removeAttribute("aria-current");
            }
        }
    });

    switch (page) {
        case "home":
            updateTimerDisplay();
            renderTasks();
            renderWeeklyChart();
            break;

        case "tasks":
            renderTasksPage();
            break;

        case "shop":
            renderShop();
            break;

        case "stats":
            renderStatsPage();
            break;

        case "settings":
            renderSettings();
            break;
    }

    /*
       No forced scrolling.
       The timer never moves the user's page.
    */
}

function renderTasksPage() {
    const panel = $("pagePanel");

    if (!panel) return;

    panel.innerHTML = `
        <div class="page-header">

            <div>
                <h1>Your tasks</h1>
                <p>Organize your homework and study goals.</p>
            </div>

            <button
                class="primary-button"
                data-action="add-task">
                + Add task
            </button>

        </div>

        <section class="card">

            <div class="task-filters">

                ${[
                    ["all", "All tasks"],
                    ["pending", "To do"],
                    ["completed", "Completed"]
                ].map(([value, label]) => `
                    <button
                        class="filter-button ${
                            taskFilter === value
                                ? "active"
                                : ""
                        }"
                        data-task-filter="${value}">
                        ${label}
                    </button>
                `).join("")}

            </div>

            <div class="task-list">
                ${taskListHTML(filteredTasks())}
            </div>

        </section>
    `;
}

function studyTask(id) {
    const task = getTask(id);

    if (!task || task.completed) return;

    if (activePlan()) {
        toast(
            "Finish or reset your current session first.",
            true
        );

        return;
    }

    navigate("home");

    if ($("focusTaskSelect")) {
        $("focusTaskSelect").value = id;
    }

    const remaining = Math.max(
        1,
        Math.ceil(
            task.duration - task.focusSeconds / 60
        )
    );

    if ($("freeStudyDuration")) {
        $("freeStudyDuration").value = remaining;
    }

    buildStudyPlan();

    setEmotion(
        "happy",
        `Ready to study ${task.name}?`
    );
}

function renderShop() {
    const panel = $("pagePanel");

    if (!panel) return;

    panel.innerHTML = `
        <div class="page-header">

            <div>
                <h1>Whirl's wardrobe</h1>
                <p>Unlock outfits with your study stars.</p>
            </div>

            <div class="star-wallet">
                ★ ${data.stars}
            </div>

        </div>

        <div class="shop-info">
            Every full minute of recorded study time
            earns one star and one XP.
        </div>

        <div class="shop-grid">

            ${shopItems.map(item => {
                const owned = data.owned.includes(item.id);

                const equipped =
                    data.equipped === item.id;

                return `
                    <article class="shop-card ${
                        equipped ? "equipped" : ""
                    }">

                        <div class="shop-preview">

                            <img
                                src="${escapeHTML(
                                    robotPath(item.id)
                                )}"
                                alt="${escapeHTML(item.name)}"
                                data-outfit-preview="${item.id}">

                        </div>

                        <h3>
                            ${escapeHTML(item.name)}
                        </h3>

                        <p>
                            ${escapeHTML(item.description)}
                        </p>

                        ${
                            equipped
                                ? `
                                    <span class="equipped-badge">
                                        Equipped
                                    </span>
                                `
                                : owned
                                    ? `
                                        <span class="owned-badge">
                                            Owned
                                        </span>
                                    `
                                    : `
                                        <span class="shop-price">
                                            ★ ${item.price}
                                        </span>
                                    `
                        }

                        <button
                            class="primary-button"
                            data-action="${
                                owned
                                    ? "equip-outfit"
                                    : "buy-outfit"
                            }"
                            data-id="${item.id}"
                            ${equipped ? "disabled" : ""}>

                            ${
                                equipped
                                    ? "Currently wearing"
                                    : owned
                                        ? "Equip outfit"
                                        : `Unlock for ${item.price} ★`
                            }

                        </button>

                    </article>
                `;
            }).join("")}

        </div>
    `;

    $$("[data-outfit-preview]").forEach(image => {
        image.onerror = () => {
            image.onerror = null;

            image.src = robotPath("original");
        };
    });
}

function buyOutfit(id) {
    const item = shopItems.find(
        item => item.id === id
    );

    if (!item) return;

    if (data.owned.includes(id)) {
        equipOutfit(id);
        return;
    }

    if (data.stars < item.price) {
        toast(
            `You need ${item.price - data.stars} more stars.`,
            true
        );

        return;
    }

    askConfirm(
        "Unlock outfit?",
        `Spend ${item.price} stars on ${item.name}?`,
        () => {
            if (
                data.owned.includes(id) ||
                data.stars < item.price
            ) {
                return;
            }

            data.stars -= item.price;
            data.owned.push(id);

            data.equipped = id;

            saveData();

            updatePlayer();
            updateRobot();

            renderShop();

            playSound("happy");

            setEmotion(
                "excited",
                "YIPPEE! A new outfit!"
            );

            toast(`${item.name} unlocked!`);
        }
    );
}

function equipOutfit(id) {
    if (!data.owned.includes(id)) return;

    data.equipped = id;

    saveData();
    updateRobot();

    if (currentPage === "shop") {
        renderShop();
    }

    setEmotion(
        "excited",
        "New outfit equipped!"
    );

    toast("Outfit equipped!");
}


/* =========================================================
   16. SETTINGS
   ========================================================= */

function applyTheme() {
    const dark = data.theme === "dark";

    document.body.classList.toggle(
        "dark-mode",
        dark
    );

    document.documentElement.dataset.theme =
        data.theme;

    text("themeIcon", dark ? "☀" : "☾");
    text("themeLabel", dark ? "Light mode" : "Dark mode");
    $("themeToggle")?.setAttribute(
        "aria-pressed",
        String(dark)
    );
}

function toggleTheme() {
    data.theme = data.theme === "dark"
        ? "light"
        : "dark";

    applyTheme();
    saveData();

    if (currentPage === "settings") {
        renderSettings();
    }
}

function toggleSound() {
    data.soundEnabled = !data.soundEnabled;

    if (data.soundEnabled) {
        unlockAudio();
        playSound("soft");
    }

    saveData();
    updatePlayer();

    if (currentPage === "settings") {
        renderSettings();
    }
}

function renderSettings() {
    const panel = $("pagePanel");

    if (!panel) return;

    panel.innerHTML = `
        <div class="page-header">

            <div>
                <h1>Settings</h1>
                <p>Make your study space your own.</p>
            </div>

        </div>

        <div class="settings-grid">

            <section class="settings-card">

                <h2>Your profile</h2>

                <label for="settingsName">
                    Display name
                </label>

                <input
                    id="settingsName"
                    maxlength="40"
                    value="${escapeHTML(data.displayName)}">

                <button
                    class="primary-button"
                    data-action="save-name">
                    Save name
                </button>

            </section>

            <section class="settings-card">

                <h2>Appearance and sound</h2>

                <div class="setting-row">

                    <label for="settingsTheme">
                        Theme
                    </label>

                    <select id="settingsTheme">

                        <option value="light"
                            ${data.theme === "light"
                                ? "selected"
                                : ""}>
                            Light
                        </option>

                        <option value="dark"
                            ${data.theme === "dark"
                                ? "selected"
                                : ""}>
                            Dark
                        </option>

                    </select>

                </div>

                <div class="setting-row">

                    <label for="settingsSound">
                        Sound effects
                    </label>

                    <input
                        type="checkbox"
                        id="settingsSound"
                        ${data.soundEnabled ? "checked" : ""}>

                </div>

                <div class="setting-row">

                    <label for="settingsReminders">
                        Friendly study reminders
                    </label>

                    <input
                        type="checkbox"
                        id="settingsReminders"
                        ${data.remindersEnabled ? "checked" : ""}>

                </div>

            </section>

            <section class="settings-card">

                <h2>Saved progress</h2>

                <p>
                    Your tasks, outfits, stars and study
                    history are saved in this browser.
                </p>

                <p>
                    You can export a backup or restore
                    your progress from a previous backup.
                </p>

                <div class="settings-actions">

                    <button
                        class="secondary-button"
                        data-action="export-data">
                        Export backup
                    </button>

                    <button
                        class="secondary-button"
                        data-action="import-data">
                        Import backup
                    </button>

                </div>

                <input
                    type="file"
                    id="importFile"
                    accept=".json,application/json"
                    hidden>

            </section>

            <section class="settings-card danger-zone">

                <h2>Reset progress</h2>

                <p>
                    This removes your saved tasks,
                    outfits, stars, XP and study history.
                </p>

                <button
                    class="danger-button"
                    data-action="reset-data">
                    Reset all progress
                </button>

            </section>

        </div>
    `;

    listen("settingsTheme", "change", event => {
        data.theme = event.target.value === "dark"
            ? "dark"
            : "light";

        applyTheme();
        saveData();
    });

    listen("settingsSound", "change", event => {
        data.soundEnabled = event.target.checked;

        if (data.soundEnabled) {
            unlockAudio();
            playSound("soft");
        }

        saveData();
        updatePlayer();
    });

    listen("settingsReminders", "change", event => {
        data.remindersEnabled = event.target.checked;

        saveData();

        toast(
            data.remindersEnabled
                ? "Study reminders enabled."
                : "Study reminders disabled."
        );
    });

    listen("importFile", "change", importData);
}

function saveName() {
    const name = $("settingsName")?.value.trim();

    if (!name) {
        toast("Please enter a display name.", true);
        return;
    }

    data.displayName = name.slice(0, 40);

    saveData();
    updatePlayer();

    toast("Display name saved!");
}

function exportData() {
    if (activePlan()) {
        persistTimer();
    }

    const file = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = `focus-first-${dateKey()}.json`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    toast("Backup exported.");
}

async function importData(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (activePlan()) {
        toast(
            "Finish or reset your study session before importing.",
            true
        );

        event.target.value = "";
        return;
    }

    try {
        const saved = JSON.parse(
            await file.text()
        );

        if (
            !saved ||
            typeof saved !== "object" ||
            !Array.isArray(saved.tasks) ||
            !Array.isArray(saved.owned) ||
            !Number.isFinite(Number(saved.stars)) ||
            !Number.isFinite(Number(saved.xp))
        ) {
            throw new Error("Invalid backup");
        }

        askConfirm(
            "Restore backup?",
            "This will replace your current saved progress with the selected backup.",
            () => {
                stopInterval();

                data = normalizeData(saved);

                data.activeStudy = null;

                plan = null;

                timer = {
                    mode: "focus",
                    duration: 0,
                    remaining: 0,
                    running: false,
                    paused: false,
                    endTime: null,
                    interval: null
                };

                saveData();

                applyTheme();
                preparePlannerFields();
                updateTaskSelect();
                buildStudyPlan();

                renderAll();
                renderSettings();

                toast("Backup restored!");
            }
        );

    } catch (error) {
        toast(
            "This file is not a valid Focus First backup.",
            true
        );
    }

    event.target.value = "";
}

function resetData() {
    askConfirm(
        "Reset all progress?",
        "This permanently removes the progress stored in this browser. Export a backup first if you want to keep it.",
        () => {
            stopInterval();

            clearTimeout(emotionTimeout);
            clearTimeout(animationTimeout);

            data = defaultData();

            plan = null;

            timer = {
                mode: "focus",
                duration: 0,
                remaining: 0,
                running: false,
                paused: false,
                endTime: null,
                interval: null
            };

            currentEmotion = "normal";

            saveData();

            applyTheme();
            preparePlannerFields();
            updateTaskSelect();
            buildStudyPlan();

            renderAll();
            navigate("home");

            speak("Ready for a fresh start!");

            toast("Progress reset.");
        }
    );
}


/* =========================================================
   17. NOTIFICATIONS AND DIALOGS
   ========================================================= */

function toast(message, error = false) {
    const element = $("toast");

    if (!element) return;

    clearTimeout(toastTimeout);

    element.textContent = message;

    element.classList.toggle("error", error);

    element.classList.add("show");

    toastTimeout = setTimeout(() => {
        element.classList.remove("show");
    }, 3500);
}

function askConfirm(title, message, callback) {
    if (!$("confirmModal")) {
        if (window.confirm(message)) {
            callback();
        }

        return;
    }

    confirmCallback = callback;

    text("confirmTitle", title);
    text("confirmMessage", message);

    show("confirmModal");

    $("confirmCancel")?.focus();
}

function closeConfirm(accepted = false) {
    const callback = confirmCallback;

    confirmCallback = null;

    show("confirmModal", false);

    if (accepted && typeof callback === "function") {
        callback();
    }
}

function updateClock() {
    const now = new Date();

    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();

    const hourAngle =
        hours * 30 + minutes * 0.5;

    const minuteAngle =
        minutes * 6;

    if ($("hourHand")) {
        $("hourHand").style.transform =
            `rotate(${hourAngle}deg)`;
    }

    if ($("minuteHand")) {
        $("minuteHand").style.transform =
            `rotate(${minuteAngle}deg)`;
    }
}


/* =========================================================
   18. EVENT LISTENERS

   Event listeners connect HTML buttons and input
   fields to JavaScript functions.
   ========================================================= */

function bindEvents() {
    document.addEventListener("pointerdown", () => {
        lastInteraction = Date.now();
        unlockAudio();
    });

    document.addEventListener("keydown", () => {
        lastInteraction = Date.now();
    });

    /*
       Event delegation also supports buttons
       created dynamically by JavaScript.
    */

    document.addEventListener("click", event => {
        const pageButton =
            event.target.closest("[data-page]");

        if (pageButton) {
            event.preventDefault();

            navigate(pageButton.dataset.page);
            return;
        }

        const filter =
            event.target.closest("[data-task-filter]");

        if (filter) {
            taskFilter = filter.dataset.taskFilter;

            $$("[data-task-filter]").forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.taskFilter === taskFilter
                );
            });

            renderTasks();
            return;
        }

        const importance =
            event.target.closest("[data-importance]");

        if (importance) {
            event.preventDefault();

            setImportance(
                importance.dataset.importance
            );

            return;
        }

        const duration =
            event.target.closest("[data-duration]");

        if (duration) {
            event.preventDefault();

            setTaskDuration(
                duration.dataset.duration
            );

            return;
        }

        const action =
            event.target.closest("[data-action]");

        if (!action || action.disabled) return;

        const id = action.dataset.id;

        switch (action.dataset.action) {
            case "add-task":
                openTaskModal();
                break;

            case "complete-task":
                completeTask(id);
                break;

            case "study-task":
                studyTask(id);
                break;

            case "edit-task":
                openTaskModal(id);
                break;

            case "delete-task":
                deleteTask(id);
                break;

            case "buy-outfit":
                buyOutfit(id);
                break;

            case "equip-outfit":
                equipOutfit(id);
                break;

            case "save-name":
                saveName();
                break;

            case "export-data":
                exportData();
                break;

            case "import-data":
                $("importFile")?.click();
                break;

            case "reset-data":
                resetData();
                break;
        }
    });

    /* Whirl interactions */

    listen("petWhirl", "click", petWhirl);
    listen("playWhirl", "click", playWhirl);
    listen("restWhirl", "click", restWhirl);
    listen("talkWhirl", "click", talkWhirl);

    enableRobotDragging();

    listen("robotImage", "keydown", event => {
        if (
            event.key === "Enter" ||
            event.key === " "
        ) {
            event.preventDefault();
            clickWhirl();
        }
    });


    listen("newWhirlMessage", "click", () => {
        const message = random(
            timer.running && timer.mode === "focus"
                ? messages.studying
                : messages.reminders
        );

        text("whirlMessage", message);

        setEmotion(
            "happy",
            message,
            4000
        );
    });

    /* Task management */

    listen("openTaskModal", "click", () => {
        openTaskModal();
    });

    listen("closeTaskModal", "click", closeTaskModal);
    listen("cancelTask", "click", closeTaskModal);
    listen("taskForm", "submit", saveTask);

    $$('input[name="deadlineOption"]').forEach(input => {
        input.addEventListener(
            "change",
            updateDeadlinePreview
        );
    });

    listen(
        "deadlineDay",
        "change",
        updateDeadlinePreview
    );

    listen(
        "deadlineMonth",
        "change",
        updateDeadlinePreview
    );

    listen("startRecommended", "click", () => {
        const task = recommendedTask();

        if (task) {
            studyTask(task.id);
        }
    });

    /* Study planner */

    listen("focusTaskSelect", "change", () => {
        if (activePlan()) return;

        const task = getTask(
            $("focusTaskSelect")?.value
        );

        if (task && $("freeStudyDuration")) {
            $("freeStudyDuration").value = Math.max(
                1,
                Math.ceil(
                    task.duration -
                    task.focusSeconds / 60
                )
            );
        }

        buildStudyPlan();
    });

    [
        "freeStudyDuration",
        "customFreeStudyDuration",
        "focusDuration",
        "customFocusDuration",
        "breakDuration"
    ].forEach(id => {
        listen(id, "input", buildStudyPlan);
        listen(id, "change", buildStudyPlan);
    });

    splitCheckbox()?.addEventListener(
        "change",
        buildStudyPlan
    );

    /* Timer controls */

    listen("timerStart", "click", startTimer);
    listen("timerPause", "click", pauseTimer);
    listen("timerReset", "click", resetTimer);

    listen("startBreak", "click", startBreak);
    listen("finishStudy", "click", finishStudy);

    listen("focusModeButton", "click", chooseFocusMode);
    listen("breakModeButton", "click", chooseBreakMode);

    /* Dialog controls */

    listen("closeSessionModal", "click", () => {
        show("sessionModal", false);
    });

    listen("sessionStartBreak", "click", startBreak);

    listen("confirmCancel", "click", () => {
        closeConfirm(false);
    });

    listen("confirmAccept", "click", () => {
        closeConfirm(true);
    });

    /* Settings */

    listen("themeToggle", "click", toggleTheme);
    listen("soundToggle", "click", toggleSound);

    /* Keyboard accessibility */

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;

        if (
            $("confirmModal") &&
            !$("confirmModal").hidden
        ) {
            closeConfirm(false);

        } else if (
            $("sessionModal") &&
            !$("sessionModal").hidden
        ) {
            show("sessionModal", false);

        } else if (
            $("taskModal") &&
            !$("taskModal").hidden
        ) {
            closeTaskModal();
        }
    });

    /*
       When returning to an inactive tab,
       calculate the correct remaining time.
    */

    document.addEventListener(
        "visibilitychange",
        () => {
            if (timer.running) {
                tickTimer();
            }

            if (activePlan()) {
                persistTimer();
            }

            // A hidden tab does not mean the student stopped studying.
            if (document.hidden) {
                leftStudyTab = timer.running && timer.mode === "focus";
            } else if (leftStudyTab) {
                leftStudyTab = false;
                if (data.remindersEnabled && timer.running && timer.mode === "focus") {
                    speak("Welcome back! Remember, you are studying for yourself :)");
                    lastStudyMessage = Date.now();
                }
            }
        }
    );

    /*
       Save the remaining countdown before leaving.
       Restored sessions return in a paused state.
    */

    window.addEventListener("pagehide", () => {
        if (activePlan()) {
            persistTimer();
        } else {
            saveData();
        }
    });
}


/* =========================================================
   19. INITIALIZATION
   ========================================================= */

function renderAll() {
    updatePlayer();
    updateRobot();
    updateWhirlStatus();

    updateTaskSelect();

    renderTasks();
    updateRecommendation();

    updateProgress();
    renderWeeklyChart();

    if (currentPage === "shop") {
        renderShop();
    }

    if (currentPage === "stats") {
        renderStatsPage();
    }

    updateTimerDisplay();
}

function initialize() {
    applyTheme();

    show("taskModal", false);
    show("sessionModal", false);
    show("confirmModal", false);

    preparePlannerFields();
    updateTaskSelect();

    bindEvents();

    const restored = restoreTimer();

    if (!restored) {
        buildStudyPlan();
    }

    renderAll();

    updateClock();

    setInterval(updateClock, 1000);

    /*
       Whirl reacts occasionally during study time.
       The reminders are less frequent to avoid
       distracting the user.
    */

    setInterval(spontaneousReaction, 35000);
    setInterval(studyReminder, 30000);

    animateRobot("pixel-idle");

    if (restored) {
        speak(
            "Your previous session is saved. Continue whenever you're ready."
        );

    } else {
        speak(
            "Hello! How long would you like to study today?"
        );
    }

    text(
        "whirlMessage",
        random(messages.reminders)
    );

    saveData();
}


/*
   Wait until the HTML has loaded before accessing
   its buttons, images and other elements.
*/

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );

} else {
    initialize();
}



/* Whirl's automatic study dialogue */

let dialogueIndex = 0;

const studyDialogue = [
    "I'm watching you :)",
    "You're studying for yourself, not for the stars!",
    "I'm cute, but I'm not the assignment.",
    "Collect knowledge, not just stars!",
    "The wardrobe can wait!",
    "Remember why you started.",
    "Don't forget to drink water!",
    "Learning is the real reward!"
];

spontaneousReaction = function () {
    if (!data.remindersEnabled ||
        document.hidden ||
        currentPage !== "home" ||
        Date.now() < angryUntil) {
        return;
    }

    if (!timer.running || timer.mode !== "focus") {
        return;
    }

    if (Date.now() - lastStudyMessage < 15000) {
        return;
    }

    lastStudyMessage = Date.now();

    const message = studyDialogue[
        dialogueIndex % studyDialogue.length
    ];

    dialogueIndex++;

    setEmotion("happy", message, 6500, false);
    speak(message);
    text("whirlMessage", message);
};

setInterval(() => spontaneousReaction(), 1000);
