// --- Initialize LocalStorage Data ---
function initData() {
    if(!localStorage.getItem('safeEscape_contacts')) {
        localStorage.setItem('safeEscape_contacts', JSON.stringify([]));
    }
    if(!localStorage.getItem('safeEscape_guests')) {
        // Generate mock guests
        const guests = [];
        for(let f=1; f<=54; f++) {
            // Random 5-10 guests per floor
            const count = Math.floor(Math.random() * 6) + 5;
            for(let i=0; i<count; i++) {
                guests.push({
                    guestId: `G-${Math.floor(Math.random()*10000)}`,
                    name: `Guest ${String.fromCharCode(65+i)}${f}`,
                    room: `${f}${String(i+1).padStart(2, '0')}`,
                    floor: f.toString(),
                    checkinTime: new Date().toISOString(),
                    status: "Safe" // Safe, Pending, Unknown
                });
            }
        }
        localStorage.setItem('safeEscape_guests', JSON.stringify(guests));
    }
    updateGuestCounter();
}

function getGuests() { return JSON.parse(localStorage.getItem('safeEscape_guests') || '[]'); }

function saveGuests(g) { 
    localStorage.setItem('safeEscape_guests', JSON.stringify(g)); 
    updateGuestCounter(); 
}

function updateGuestCounter() {
    const el = document.getElementById('nav-guest-count');
    if (el) {
        const count = getGuests().length;
        el.innerText = count;
    }
}

// Call init on load
initData();
