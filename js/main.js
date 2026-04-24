// --- Dark/Light Mode Toggle ---
const themeBtn = document.getElementById('theme-btn');
let currentTheme = 'dark';
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        themeBtn.textContent = currentTheme === 'dark' ? '🌙' : '☀️';
    });
}

// --- Background Particles Animation ---
const canvas = document.getElementById('bg-canvas');
let ctx, particles = [];
if (canvas) {
    ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2 + 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if(this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if(this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = currentTheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
            ctx.fill();
        }
    }
    
    for(let i=0; i<50; i++) particles.push(new Particle());
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        for(let i=0; i<particles.length; i++) {
            for(let j=i+1; j<particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if(dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = currentTheme === 'dark' ? `rgba(255,255,255,${0.1 - dist/1500})` : `rgba(0,0,0,${0.1 - dist/1500})`;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();
}

// --- Scroll Animations (Intersection Observer) ---
const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            entry.target.classList.add('visible');
            if(entry.target.classList.contains('hero-content')) {
                startCounters();
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// --- Number Counters ---
let countersStarted = false;
function startCounters() {
    if(countersStarted) return;
    countersStarted = true;
    document.querySelectorAll('.counter').forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        const updateCounter = () => {
            current += increment;
            if(current < target) {
                counter.innerText = Math.ceil(current).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        updateCounter();
    });
}

// --- Language Chips ---
const languages = [
    "🇬🇧 English", "🇪🇸 Español", "🇫🇷 Français", "🇩🇪 Deutsch", "🇮🇹 Italiano", 
    "🇨🇳 中文", "🇯🇵 日本語", "🇰🇷 한국어", "🇷🇺 Русский", "🇸🇦 العربية",
    "🇮🇳 हिन्दी", "🇵🇹 Português", "🇳🇱 Nederlands", "🇹🇷 Türkçe", "🇻🇳 Tiếng Việt",
    "🇹🇭 ไทย", "🇸🇪 Svenska", "🇵🇱 Polski", "🇬🇷 Ελληνικά", "🇮🇩 Bahasa"
];
const langGrid = document.getElementById('lang-grid');
if (langGrid) {
    languages.forEach((lang, i) => {
        const chip = document.createElement('div');
        chip.className = 'lang-chip glass fade-in';
        chip.style.transitionDelay = `${(i % 5) * 0.1}s`;
        chip.innerText = lang;
        langGrid.appendChild(chip);
        observer.observe(chip);
    });
}

// --- Emergency Demo Section ---
const triggerBtn = document.getElementById('trigger-demo-btn');
const resetBtn = document.getElementById('reset-demo-btn');
const timeline = document.getElementById('event-timeline');
const soundToggle = document.getElementById('sound-toggle');

let demoTimeouts = [];
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playBeep() {
    if(!soundToggle || !soundToggle.checked) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.value = 880; // A5
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
}

const events = [
    { title: "🚨 Fire alarm detected", desc: "Smoke sensor triggered on Floor 12, Room 1204.", type: "alert", delay: 500 },
    { title: "📢 All guests notified", desc: "Push & SMS dispatched in 18 languages to 1,240 active devices.", type: "normal", delay: 2000 },
    { title: "🗺 Exit routes dispatched", desc: "Dynamic pathfinding updating screens in corridors and apps.", type: "normal", delay: 3500 },
    { title: "📞 Emergency services auto-called", desc: "Fire Dept notified. ETA: 4 mins.", type: "normal", delay: 5000 },
    { title: "👥 Staff dashboard activated", desc: "45 wardens deployed to key chokepoints.", type: "normal", delay: 6500 },
    { title: "✅ Partial evacuation confirmed", desc: "850 guests cleared from hazard zone.", type: "normal", delay: 8500 },
    { title: "✅ All guests safe", desc: "Incident log saved. Awaiting all-clear from FD.", type: "normal", delay: 11000 }
];

if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
        resetDemo();
        triggerBtn.disabled = true;
        
        const guests = getGuests().map(g => ({...g, status: 'Pending'}));
        saveGuests(guests);
        if (typeof updateGuestPanel === 'function') updateGuestPanel(document.getElementById('floor-select').value);

        let accumulatedDelay = 0;
        events.forEach((ev, i) => {
            accumulatedDelay = ev.delay;
            const t = setTimeout(() => {
                playBeep();
                const el = document.createElement('div');
                el.className = `timeline-event ${ev.type}`;
                const timeStr = new Date().toLocaleTimeString([], {hour12:false});
                el.innerHTML = `
                    <div class="timeline-time">${timeStr}</div>
                    <div class="timeline-content">
                        <h4 style="margin-bottom:5px; color:${ev.type==='alert'?'var(--accent-red)':'var(--accent-teal)'}">${ev.title}</h4>
                        <p style="font-size:0.9rem; opacity:0.8;">${ev.desc}</p>
                    </div>
                `;
                timeline.appendChild(el);
                void el.offsetWidth; // Trigger reflow
                el.classList.add('active');
                
                if(i === 5) {
                    const g = getGuests().map((guest, idx) => ({...guest, status: idx%3===0 ? 'Safe' : 'Pending'}));
                    saveGuests(g);
                    if (typeof updateGuestPanel === 'function') updateGuestPanel(document.getElementById('floor-select').value);
                }
                if(i === 6) {
                    const g = getGuests().map(guest => ({...guest, status: 'Safe'}));
                    saveGuests(g);
                    if (typeof updateGuestPanel === 'function') updateGuestPanel(document.getElementById('floor-select').value);
                    triggerBtn.disabled = false;
                }
            }, accumulatedDelay);
            demoTimeouts.push(t);
        });
    });
}

if (resetBtn) {
    resetBtn.addEventListener('click', resetDemo);
}

function resetDemo() {
    demoTimeouts.forEach(t => clearTimeout(t));
    demoTimeouts = [];
    if (timeline) timeline.innerHTML = '';
    if (triggerBtn) triggerBtn.disabled = false;
    
    const g = getGuests().map(guest => ({...guest, status: 'Safe'}));
    saveGuests(g);
    if (typeof updateGuestPanel === 'function') updateGuestPanel(document.getElementById('floor-select').value);
}

// --- Contact Form ---
const reportForm = document.getElementById('report-form');
const toast = document.getElementById('success-toast');

function showToast() {
    if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }
}

if (reportForm) {
    reportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newEntry = {
            id: 'RPT-' + Date.now().toString(36),
            name: document.getElementById('form-name').value,
            room: document.getElementById('form-room').value,
            floor: document.getElementById('form-floor').value,
            phone: document.getElementById('form-phone').value,
            issueType: document.getElementById('form-type').value,
            message: document.getElementById('form-msg').value,
            timestamp: new Date().toISOString()
        };
        
        const contacts = JSON.parse(localStorage.getItem('safeEscape_contacts') || '[]');
        contacts.push(newEntry);
        localStorage.setItem('safeEscape_contacts', JSON.stringify(contacts));
        
        reportForm.reset();
        showToast();
        const adminDashboardView = document.getElementById('admin-dashboard-view');
        if(adminDashboardView && adminDashboardView.style.display === 'block' && typeof loadAdminTable === 'function') {
            loadAdminTable();
        }
    });
}
