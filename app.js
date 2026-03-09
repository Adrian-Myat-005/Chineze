let currentHSK = '';
let currentMode = '';
let currentSubmode = '';
let currentUnit = 0;
let currentIndex = 0;
let currentWordList = [];
let currentLang = 'burmese'; // Default Burmese
let writer = null;
let isWritingMode = false;
let isHintOn = true;
let currentStrokeIndex = 0;
let strokeCount = 0;
let isAnimating = false;
let isActionBusy = false;
let selectedCharIndex = 0;

// Initialize Theme
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
}
updateThemeIcon();

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const btn = document.getElementById('theme-btn-main');
    if (btn) {
        const isDark = document.body.classList.contains('dark-mode');
        // Sun symbol for light mode, Moon symbol for dark mode
        btn.innerHTML = isDark ? '&#9789;&#xFE0E;' : '&#9728;&#xFE0E;';
    }
}

function navigateTo(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    let el = document.getElementById(viewId) || 
             document.getElementById(viewId + '-page') || 
             document.getElementById(viewId + '-view');
    if (el) el.classList.remove('hidden');
}

function selectHSK(hsk) { currentHSK = hsk; navigateTo('mode'); }
function selectMode(mode) { currentMode = mode; navigateTo('submode'); }
function selectSubmode(submode) {
    currentSubmode = submode;
    if (submode === 'practice') { renderUnits(); navigateTo('unit'); }
    else alert('Test mode coming soon!');
}

function renderUnits() {
    const list = document.getElementById('unit-list');
    list.innerHTML = '';
    const data = hskData[currentHSK] || [];
    if (data.length === 0) {
        list.innerHTML = '<p>No data available for this level yet.</p>';
        return;
    }
    const unitsCount = Math.ceil(data.length / 10);
    for (let i = 0; i < unitsCount; i++) {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.innerText = (i + 1);
        btn.onclick = () => startUnit(i);
        list.appendChild(btn);
    }
}

function startUnit(unit) {
    currentUnit = unit;
    currentIndex = 0;
    const data = hskData[currentHSK] || [];
    currentWordList = data.slice(unit * 10, unit * 10 + 10);
    if (currentWordList.length === 0) return;
    if (currentMode === 'flashcards') { showFlashcard(); navigateTo('flashcard'); }
    else { showWriting(); navigateTo('writing'); }
}

function showFlashcard() {
    const word = currentWordList[currentIndex];
    const card = document.getElementById('fc-card');
    if (card) card.classList.remove('is-flipped');
    
    const audioContainer = document.getElementById('fc-audio-container');
    if (audioContainer) audioContainer.classList.add('hidden');
    
    document.getElementById('fc-char').innerText = word.character;
    document.getElementById('fc-pinyin').innerText = word.pinyin;
    document.getElementById('fc-meaning').innerText = word[currentLang];
}

function flipCard() {
    if (currentMode === 'flashcards') {
        const card = document.getElementById('fc-card');
        const audioContainer = document.getElementById('fc-audio-container');
        if (card) {
            card.classList.toggle('is-flipped');
            const isBack = card.classList.contains('is-flipped');
            if (audioContainer) {
                if (isBack) audioContainer.classList.remove('hidden');
                else audioContainer.classList.add('hidden');
            }
            if (isBack) speakChar();
        }
    }
}

function toggleLanguage() {
    currentLang = currentLang === 'burmese' ? 'english' : 'burmese';
    const word = currentWordList[currentIndex];
    const fcMeaning = document.getElementById('fc-meaning');
    const wrMeaning = document.getElementById('wr-meaning');
    if (fcMeaning) fcMeaning.innerText = word[currentLang];
    if (wrMeaning) wrMeaning.innerText = word[currentLang];
}

function nextCard() {
    writerPause();
    isActionBusy = false; // Force unlock for instant navigation
    currentIndex++;
    if (currentIndex >= currentWordList.length) {
        alert('Unit completed!');
        navigateTo('unit');
        return;
    }
    selectedCharIndex = 0; 
    if (currentMode === 'flashcards') showFlashcard();
    else showWriting(0);
}

function prevCard() {
    writerPause();
    isActionBusy = false; // Force unlock for instant navigation
    if (currentIndex > 0) {
        currentIndex--;
        selectedCharIndex = 0;
        if (currentMode === 'flashcards') showFlashcard();
        else showWriting(0);
    }
}

function speakChar() {
    const char = currentWordList[currentIndex].character;
    const utterance = new SpeechSynthesisUtterance(char);
    utterance.lang = 'zh-CN';
    window.speechSynthesis.speak(utterance);
}

// --- Writing Logic ---

function showWriting(charIndex = 0) {
    const originalWord = currentWordList[currentIndex];
    const cleanCharString = originalWord.character.replace(/\(.*?\)/g, '');
    selectedCharIndex = charIndex;
    
    document.getElementById('wr-char-hint').innerText = cleanCharString;
    document.getElementById('wr-pinyin').innerText = originalWord.pinyin;
    document.getElementById('wr-meaning').innerText = originalWord[currentLang];
    document.getElementById('wr-feedback').innerText = '';
    
    currentStrokeIndex = 0;
    strokeCount = 0;
    isAnimating = false;
    isActionBusy = false;
    
    const selector = document.getElementById('wr-char-selector');
    selector.innerHTML = '';
    if (cleanCharString.length > 1) {
        for (let i = 0; i < cleanCharString.length; i++) {
            const tab = document.createElement('div');
            tab.className = 'char-tab' + (i === selectedCharIndex ? ' active' : '');
            tab.innerText = cleanCharString[i];
            tab.onclick = () => showWriting(i);
            selector.appendChild(tab);
        }
    }

    const target = document.getElementById('hanzi-target');
    if (target) {
        target.innerHTML = '';
        const charToDraw = cleanCharString[selectedCharIndex];
        
        HanziWriter.loadCharacterData(charToDraw).then(function(charData) {
            target.innerHTML = '';
            strokeCount = charData.strokes.length;
            
            // Check theme for colors
            const isDark = document.body.classList.contains('dark-mode');
            
            writer = HanziWriter.create('hanzi-target', charToDraw, {
                width: 220, height: 220, padding: 5,
                showOutline: isHintOn, showCharacter: false,
                strokeAnimationSpeed: 1, delayBetweenStrokes: 200,
                strokeColor: isDark ? '#ffffff' : '#333333',
                outlineColor: isDark ? '#444444' : '#dddddd'
            });
            
            if (isWritingMode) {
                writer.quiz({
                    onCorrectStroke: () => { document.getElementById('wr-feedback').innerText = 'OK'; },
                    onMistake: () => { document.getElementById('wr-feedback').innerText = 'X'; },
                    onComplete: () => { document.getElementById('wr-feedback').innerText = 'DONE'; }
                });
            }
        }).catch(err => {
            target.innerHTML = 'Error loading character';
        });
    }
    updatePlayPauseIcon();
}

async function writerAnimate() {
    if (!writer || isAnimating || strokeCount === 0) return;
    isAnimating = true;
    updatePlayPauseIcon();
    while (isAnimating && currentStrokeIndex < strokeCount) {
        try {
            await writer.animateStroke(currentStrokeIndex);
            currentStrokeIndex++;
            if (isAnimating && currentStrokeIndex < strokeCount) {
                await new Promise(r => setTimeout(r, 200));
            }
        } catch (e) { break; }
    }
    isAnimating = false;
    updatePlayPauseIcon();
}

function writerPause() {
    isAnimating = false;
    if (writer) writer.pauseAnimation();
    updatePlayPauseIcon();
}

async function togglePlayPause() {
    if (isActionBusy) return;
    if (isAnimating) { writerPause(); } 
    else {
        if (currentStrokeIndex >= strokeCount) { clearStrokes(); }
        await writerAnimate();
    }
}

function clearStrokes() {
    isAnimating = false;
    currentStrokeIndex = 0;
    if (writer) {
        writer.pauseAnimation();
        writer.hideCharacter();
    }
    updatePlayPauseIcon();
}

function updatePlayPauseIcon() {
    const btn = document.getElementById('play-pause-btn');
    if (btn) btn.innerText = isAnimating ? '‖' : '▶';
}

async function writerStepForward() { 
    if (isActionBusy) return;
    isActionBusy = true;
    try {
        writerPause();
        if (writer && currentStrokeIndex < strokeCount) {
            await writer.animateStroke(currentStrokeIndex);
            currentStrokeIndex++;
        }
    } finally { isActionBusy = false; }
}

async function writerStepBackward() {
    if (isActionBusy) return;
    isActionBusy = true;
    try {
        writerPause();
        if (writer && currentStrokeIndex > 0) {
            currentStrokeIndex--;
            await writer.hideCharacter();
            const isDark = document.body.classList.contains('dark-mode');
            for (let i = 0; i < currentStrokeIndex; i++) {
                await writer.animateStroke(i, { speed: 9999 });
            }
        }
    } finally { isActionBusy = false; }
}

function toggleWritingMode() {
    isWritingMode = !isWritingMode;
    document.getElementById('toggle-writing-btn').innerText = isWritingMode ? 'Quiz' : 'Ani';
    showWriting(selectedCharIndex);
}

function toggleHint() {
    isHintOn = !isHintOn;
    document.getElementById('toggle-hint-btn').innerText = isHintOn ? 'Hint' : 'Off';
    showWriting(selectedCharIndex);
}
