document.addEventListener('DOMContentLoaded', () => {
    // ---- Theme Toggling ----
    const themeBtn = document.getElementById('theme-toggle');
    const bodyElement = document.body;
    
    // Check local storage for theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        bodyElement.setAttribute('data-theme', 'dark');
        if(themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> <span>Light Mode</span>';
    }

    if(themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = bodyElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                bodyElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>';
            } else {
                bodyElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> <span>Light Mode</span>';
            }
        });
    }

    // ---- Mobile Menu Toggling ----
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('show');
            const icon = mobileMenuBtn.querySelector('i');
            if (navMenu.classList.contains('show')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // ---- Audio Context for Sound Feedback ----
    function playClickSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.value = 800;
            
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.1);
        } catch(e) {
            console.log("Audio not supported or disabled");
        }
    }

    function triggerVibration() {
        if (navigator.vibrate) {
            navigator.vibrate(50); // Vibrate for 50ms
        }
    }

    // ---- Click Counter Logic (Multi-Counter Support) ----
    const countersContainer = document.getElementById('counters-container');
    const addCounterBtn = document.getElementById('add-counter-btn');
    const exportJsonBtn = document.getElementById('export-json-btn');
    const exportExcelBtn = document.getElementById('export-excel-btn');
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    const toggleSound = document.getElementById('toggle-sound');
    const toggleVibration = document.getElementById('toggle-vibration');
    
    let clickCounters = JSON.parse(localStorage.getItem('clickCountersConfig')) || [
        { id: 'default', name: 'Counter 1', count: 0, step: 0, history: [] }
    ];
    let activeCounterId = localStorage.getItem('activeCounterId') || clickCounters[0].id;

    function saveCounters() {
        localStorage.setItem('clickCountersConfig', JSON.stringify(clickCounters));
        localStorage.setItem('activeCounterId', activeCounterId);
    }

    function renderCounters() {
        if(!countersContainer) return;
        countersContainer.innerHTML = '';
        clickCounters.forEach(counter => {
            const card = document.createElement('div');
            card.className = `card counter-card ${counter.id === activeCounterId ? 'active-counter' : ''}`;
            card.onclick = (e) => {
                if(!e.target.closest('button') && !e.target.closest('input')) {
                    setActiveCounter(counter.id);
                }
            };
            
            // Render HTML
            card.innerHTML = `
                <div class="counter-header-info">
                    <input type="text" class="counter-name-input" value="${counter.name}" data-id="${counter.id}">
                    ${clickCounters.length > 1 ? `<button class="btn-remove-counter" data-id="${counter.id}" title="Remove Counter"><i class="fa-solid fa-xmark"></i></button>` : ''}
                </div>
                <div class="counter-display">
                    <span id="display-${counter.id}">${counter.count}</span>
                </div>
                <div class="counter-controls">
                    <button class="btn btn-secondary btn-minus" data-id="${counter.id}" title="Decrease Count"><i class="fa-solid fa-minus"></i></button>
                    <button class="btn btn-primary btn-plus" data-id="${counter.id}" title="Increase Count"><i class="fa-solid fa-plus"></i></button>
                </div>
                <div class="counter-settings">
                    <div class="step-group">
                        <label>Step:</label>
                        <input type="number" class="input-light step-input" data-id="${counter.id}" value="${counter.step}" min="0">
                    </div>
                    <button class="btn btn-danger btn-reset" data-id="${counter.id}"><i class="fa-solid fa-rotate-right"></i> Reset</button>
                </div>
            `;
            countersContainer.appendChild(card);
        });
        attachCounterEvents();
    }

    function setActiveCounter(id) {
        activeCounterId = id;
        saveCounters();
        renderCounters();
    }

    function attachCounterEvents() {
        document.querySelectorAll('.btn-plus').forEach(btn => {
            btn.onclick = () => handleCounterAction(btn.getAttribute('data-id'), 'add');
        });
        document.querySelectorAll('.btn-minus').forEach(btn => {
            btn.onclick = () => handleCounterAction(btn.getAttribute('data-id'), 'subtract');
        });
        document.querySelectorAll('.btn-reset').forEach(btn => {
            btn.onclick = () => handleCounterAction(btn.getAttribute('data-id'), 'reset');
        });
        document.querySelectorAll('.btn-remove-counter').forEach(btn => {
            btn.onclick = () => {
                if(confirm('Are you sure you want to remove this counter?')) {
                    removeCounter(btn.getAttribute('data-id'));
                }
            }
        });
        document.querySelectorAll('.counter-name-input').forEach(input => {
            input.onchange = (e) => {
                const id = input.getAttribute('data-id');
                const counter = clickCounters.find(c => c.id === id);
                if(counter) {
                    counter.name = e.target.value;
                    saveCounters();
                }
            }
        });
        document.querySelectorAll('.step-input').forEach(input => {
            input.onchange = (e) => {
                const id = input.getAttribute('data-id');
                const counter = clickCounters.find(c => c.id === id);
                if(counter) {
                    counter.step = parseInt(e.target.value) || 1;
                    saveCounters();
                }
            }
        });
    }

    function removeCounter(id) {
        clickCounters = clickCounters.filter(c => c.id !== id);
        if(activeCounterId === id && clickCounters.length > 0) {
            activeCounterId = clickCounters[0].id;
        }
        saveCounters();
        renderCounters();
    }

    function handleCounterAction(id, action) {
        const counter = clickCounters.find(c => c.id === id);
        if(!counter) return;

        setActiveCounter(id); // Clicking a button implicitly sets it as active

        if (action === 'add') {
            counter.count += counter.step;
            logHistory(counter, 'Added', counter.step);
            playInteractionSense();
            animateCounter(id, 'scale(1.1)');
        } else if (action === 'subtract') {
            counter.count -= counter.step;
            logHistory(counter, 'Subtracted', counter.step);
            playInteractionSense();
            animateCounter(id, 'scale(0.9)');
        } else if (action === 'reset') {
            counter.count = 0;
            counter.history = [];
            playInteractionSense();
        }
        saveCounters();
        renderCounters(); // To show updated counts/states
    }

    function animateCounter(id, transformVal) {
        const display = document.getElementById(`display-${id}`);
        if(display) {
            display.style.transform = transformVal;
            setTimeout(() => display.style.transform = 'scale(1)', 150);
        }
    }

    function logHistory(counter, actionStr, val) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const sign = actionStr === 'Added' ? '+' : '-';
        counter.history.push({
            time: time,
            action: `${sign}${val}`,
            total: counter.count
        });
        if(counter.history.length > 50) counter.history.shift();
    }

    function playInteractionSense() {
        if(toggleSound && toggleSound.checked) playClickSound();
        if(toggleVibration && toggleVibration.checked) triggerVibration();
    }

    if(countersContainer) {
        renderCounters();
        
        if(addCounterBtn) {
            addCounterBtn.onclick = () => {
                const newId = 'counter-' + Date.now();
                clickCounters.push({
                    id: newId,
                    name: `Counter ${clickCounters.length + 1}`,
                    count: 0,
                    step: 1,
                    history: []
                });
                setActiveCounter(newId);
                saveCounters();
                renderCounters();
            };
        }

        if(exportJsonBtn) {
            exportJsonBtn.onclick = () => {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(clickCounters, null, 2));
                const dlAnchorElem = document.createElement('a');
                dlAnchorElem.setAttribute("href", dataStr);
                dlAnchorElem.setAttribute("download", `Counters_Export_${new Date().toISOString().split('T')[0]}.json`);
                dlAnchorElem.click();
            };
        }

        if(exportExcelBtn) {
            exportExcelBtn.onclick = () => {
                if(typeof XLSX === 'undefined') return alert('Excel export library not loaded.');
                const wsData = clickCounters.map(c => ({
                    ID: c.id,
                    Name: c.name,
                    Count: c.count,
                    Step: c.step
                }));
                const ws = XLSX.utils.json_to_sheet(wsData);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Counters");
                XLSX.writeFile(wb, `Counters_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
            };
        }

        if(exportPdfBtn) {
            exportPdfBtn.onclick = () => {
                if(typeof window.jspdf === 'undefined') return alert('PDF export library not loaded.');
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                doc.text("Utility Tools - Click Counters Export", 14, 15);
                
                const tableData = clickCounters.map(c => [c.name, c.count.toString(), c.step.toString()]);
                
                doc.autoTable({
                    startY: 25,
                    head: [['Counter Name', 'Total Count', 'Increment Step']],
                    body: tableData,
                });
                
                doc.save(`Counters_Export_${new Date().toISOString().split('T')[0]}.pdf`);
            };
        }

        // Global Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            // Only trigger if not typing in an input or textarea
            if(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            // Find the active tab tool section
            const activeSection = document.querySelector('.tool-section.active');
            if(activeSection && activeSection.id === 'click-counter') {
                if(e.code === 'Space') {
                    e.preventDefault(); // Prevent scrolling
                    handleCounterAction(activeCounterId, 'add');
                } else if(e.code === 'Escape') {
                    e.preventDefault();
                    if(confirm('Reset active counter?')) {
                        handleCounterAction(activeCounterId, 'reset');
                    }
                }
            }
        });
    }

    // ---- Word Counter Logic ----
    const textInput = document.getElementById('text-input');
    const countWords = document.getElementById('count-words');
    const countChars = document.getElementById('count-chars');
    const countSentences = document.getElementById('count-sentences');
    const countParagraphs = document.getElementById('count-paragraphs');
    const readTime = document.getElementById('read-time');
    const speakTime = document.getElementById('speak-time');
    
    const googleTitleCount = document.getElementById('google-title-count');
    const limitGoogleTitleProgress = document.getElementById('google-title-progress');
    const googleDescCount = document.getElementById('google-desc-count');
    const limitGoogleDescProgress = document.getElementById('google-desc-progress');
    const facebookCount = document.getElementById('facebook-count');
    const limitFacebookProgress = document.getElementById('facebook-progress');
    
    const twitterCount = document.getElementById('twitter-count');
    const limitTwitterProgress = document.getElementById('twitter-progress');
    const linkedinCount = document.getElementById('linkedin-count');
    const limitLinkedinProgress = document.getElementById('linkedin-progress');
    
    const btnCopy = document.getElementById('btn-copy');
    const btnClear = document.getElementById('btn-clear');

    if (textInput) {
        // Load saved text
        const savedText = localStorage.getItem('wordCounterText') || '';
        textInput.value = savedText;
        updateWordMetrics(savedText);

        textInput.addEventListener('input', (e) => {
            const text = e.target.value;
            localStorage.setItem('wordCounterText', text);
            updateWordMetrics(text);
        });

        btnCopy.addEventListener('click', () => {
            if (!textInput.value) return;
            window.logWordHistory();
            navigator.clipboard.writeText(textInput.value).then(() => {
                const originalText = btnCopy.innerHTML;
                btnCopy.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                btnCopy.classList.add('btn-primary');
                btnCopy.classList.remove('btn-outline');
                setTimeout(() => {
                    btnCopy.innerHTML = originalText;
                    btnCopy.classList.remove('btn-primary');
                    btnCopy.classList.add('btn-outline');
                }, 2000);
            });
        });

        btnClear.addEventListener('click', () => {
            if(textInput.value.length === 0) return;
            if(confirm('Are you sure you want to clear all text?')) {
                window.logWordHistory();
                textInput.value = '';
                localStorage.setItem('wordCounterText', '');
                updateWordMetrics('');
                textInput.focus();
            }
        });
    }

    function updateWordMetrics(text) {
        const charCountVal = text.length;
        const wordCountVal = text.trim() === '' ? 0 : text.trim().split(/\s+/).filter(w => w.length > 0).length;
        const sentenceCountVal = text.trim() === '' ? 0 : (text.match(/[^.!?]+[.!?]+/g) || []).length;
        const paragraphCountVal = text.trim() === '' ? 0 : text.split(/\n+/).filter(p => p.trim() !== '').length;

        countChars.textContent = charCountVal;
        countWords.textContent = wordCountVal;
        countSentences.textContent = sentenceCountVal;
        countParagraphs.textContent = paragraphCountVal;

        // Reading time (avg 225 words per min)
        const readMins = Math.ceil(wordCountVal / 225) || 0;
        readTime.textContent = `< 1 min`;
        if(wordCountVal >= 225) {
            readTime.textContent = `~${readMins} min`;
        }

        // Speaking time (avg 130 words per min)
        const speakMins = Math.ceil(wordCountVal / 130) || 0;
        speakTime.textContent = `< 1 min`;
        if(wordCountVal >= 130) {
            speakTime.textContent = `~${speakMins} min`;
        }

        // Social Limits
        if(limitGoogleTitleProgress) updateProgressBar(limitGoogleTitleProgress, googleTitleCount, charCountVal, 60);
        if(limitGoogleDescProgress) updateProgressBar(limitGoogleDescProgress, googleDescCount, charCountVal, 160);
        if(limitFacebookProgress) updateProgressBar(limitFacebookProgress, facebookCount, charCountVal, 63206);
        if(limitTwitterProgress) updateProgressBar(limitTwitterProgress, twitterCount, charCountVal, 280);
        if(limitLinkedinProgress) updateProgressBar(limitLinkedinProgress, linkedinCount, charCountVal, 3000);
    }

    function updateProgressBar(barEl, textEl, current, max) {
        textEl.textContent = `${current}/${max}`;
        let percentage = (current / max) * 100;
        if (percentage > 100) percentage = 100;
        
        barEl.style.width = `${percentage}%`;
        
        // Colors
        barEl.classList.remove('warning', 'danger');
        if (current === max && max > 0) {
            textEl.style.color = '#10B981'; // Green for exact
        } else if (current > max) {
            barEl.classList.add('danger');
            textEl.style.color = 'var(--danger-color)'; // Red for exceeded
        } else {
            textEl.style.color = 'inherit'; // default
        }
    }

    // ---- History Modals Logic ----
    const clickHistoryContainer = document.getElementById('click-history-container');
    const wordHistoryContainer = document.getElementById('word-history-container');
    const btnHistoryCounter = document.getElementById('history-counter-btn');
    const btnHistoryWord = document.getElementById('btn-history-word');
    const closeClickHistory = document.getElementById('close-click-history');
    const closeWordHistory = document.getElementById('close-word-history');
    const clickHistoryList = document.getElementById('click-history-list');
    const wordHistoryList = document.getElementById('word-history-list');

    let wordHistory = JSON.parse(localStorage.getItem('wordHistoryConfig')) || [];

    if(btnHistoryCounter) {
        btnHistoryCounter.addEventListener('click', () => {
            clickHistoryContainer.style.display = clickHistoryContainer.style.display === 'none' ? 'block' : 'none';
            renderClickHistory();
        });
    }

    if(closeClickHistory) {
        closeClickHistory.addEventListener('click', () => {
            clickHistoryContainer.style.display = 'none';
        });
    }

    if(btnHistoryWord) {
        btnHistoryWord.addEventListener('click', () => {
            wordHistoryContainer.style.display = wordHistoryContainer.style.display === 'none' ? 'block' : 'none';
            renderWordHistory();
        });
    }

    if(closeWordHistory) {
        closeWordHistory.addEventListener('click', () => {
            wordHistoryContainer.style.display = 'none';
        });
    }

    function renderClickHistory() {
        if(!clickHistoryList) return;
        const activeCounter = clickCounters.find(c => c.id === activeCounterId);
        if(!activeCounter || activeCounter.history.length === 0) {
            clickHistoryList.innerHTML = '<span class="text-muted">No history yet.</span>';
            return;
        }
        clickHistoryList.innerHTML = activeCounter.history.slice().reverse().map(h => 
            `<div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:4px;">
                <span><i class="fa-regular fa-clock"></i> ${h.time}</span>
                <span style="color:var(--primary-color); font-weight:600;">${h.action} (Total: ${h.total})</span>
            </div>`
        ).join('');
    }

    function renderWordHistory() {
        if(!wordHistoryList) return;
        if(wordHistory.length === 0) {
            wordHistoryList.innerHTML = '<span class="text-muted">No history yet.</span>';
            return;
        }
        wordHistoryList.innerHTML = wordHistory.slice().reverse().map(h => 
            `<div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:4px;">
                <span><i class="fa-regular fa-clock"></i> ${h.time}</span>
                <span style="font-weight:600;">${h.words} Words, ${h.chars} Chars</span>
            </div>`
        ).join('');
    }

    window.logWordHistory = function() {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const charCountVal = countChars ? countChars.textContent : 0;
        const wordCountVal = countWords ? countWords.textContent : 0;
        
        if(wordHistory.length > 0) {
            const last = wordHistory[wordHistory.length - 1];
            if(last.words == wordCountVal && last.chars == charCountVal) return;
        }
        if(wordCountVal == 0 && charCountVal == 0) return;

        wordHistory.push({ time, words: wordCountVal, chars: charCountVal });
        if(wordHistory.length > 20) wordHistory.shift();
        localStorage.setItem('wordHistoryConfig', JSON.stringify(wordHistory));
        if(wordHistoryContainer && wordHistoryContainer.style.display === 'block') {
            renderWordHistory();
        }
    };

    // ---- Back to Top Logic ----
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});
