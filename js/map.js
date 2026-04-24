// --- Hotel Map System ---
const floorSelect = document.getElementById('floor-select');
if (floorSelect) {
    for(let i=1; i<=54; i++) {
        const opt = document.createElement('option');
        opt.value = i; opt.innerText = `Floor ${i}`;
        floorSelect.appendChild(opt);
    }
}

const roomsGroup = document.getElementById('rooms-group');
const exitsGroup = document.getElementById('exits-group');
const heatmapGroup = document.getElementById('heatmap-group');
const guestListContainer = document.getElementById('guest-list-container');
const currentFloorDisplay = document.getElementById('current-floor-display');
const guestLocator = document.getElementById('guest-locator');
const pathLine = document.getElementById('shortest-path');
const heatmapToggle = document.getElementById('heatmap-toggle');

// Layout constants
const layout = {
    outerRect: {x: 100, y: 100, w: 600, h: 400},
    innerRect: {x: 250, y: 250, w: 300, h: 100},
    roomDepth: 40,
    corridorWidth: 110 // 250-100 - 40 = 110
};

const roomsData = [];
const exitsData = [
    {x: 150, y: 100}, {x: 400, y: 100}, {x: 650, y: 100}, // Top
    {x: 150, y: 500}, {x: 400, y: 500}, {x: 650, y: 500}, // Bottom
    {x: 100, y: 200}, {x: 100, y: 400},                   // Left
    {x: 700, y: 200}, {x: 700, y: 400},                   // Right
    {x: 250, y: 300}, {x: 550, y: 300},                   // Inner left/right
    {x: 400, y: 250}, {x: 400, y: 350},                   // Inner top/bottom
    {x: 100, y: 100}                                      // Corner
];

function generateFloorMap() {
    if (!roomsGroup) return;
    roomsGroup.innerHTML = '';
    exitsGroup.innerHTML = '';
    heatmapGroup.innerHTML = '';
    roomsData.length = 0;

    let roomIdx = 1;
    const floor = floorSelect.value;
    
    // Generate outer rooms (Top, Bottom, Left, Right)
    for(let x=100; x<700; x+=50) { addRoom(x, 60, 50, layout.roomDepth, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let x=100; x<700; x+=50) { addRoom(x, 500, 50, layout.roomDepth, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let y=140; y<500; y+=50) { addRoom(60, y, layout.roomDepth, 50, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let y=140; y<500; y+=50) { addRoom(700, y, layout.roomDepth, 50, `${floor}${String(roomIdx++).padStart(2,'0')}`); }

    // Inner rooms (Atrium edge)
    for(let x=250; x<550; x+=50) { addRoom(x, 210, 50, layout.roomDepth, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let x=250; x<550; x+=50) { addRoom(x, 350, 50, layout.roomDepth, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let y=250; y<350; y+=50) { addRoom(210, y, layout.roomDepth, 50, `${floor}${String(roomIdx++).padStart(2,'0')}`); }
    for(let y=250; y<350; y+=50) { addRoom(550, y, layout.roomDepth, 50, `${floor}${String(roomIdx++).padStart(2,'0')}`); }

    // Draw Exits
    exitsData.forEach((ex, i) => {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("transform", `translate(${ex.x}, ${ex.y})`);
        
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", "-15"); rect.setAttribute("y", "-10");
        rect.setAttribute("width", "30"); rect.setAttribute("height", "20");
        rect.setAttribute("rx", "3"); rect.setAttribute("class", "map-exit");
        
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", "0"); text.setAttribute("y", "3");
        text.setAttribute("class", "map-exit-label"); text.setAttribute("text-anchor", "middle");
        text.textContent = "EXIT";

        g.appendChild(rect); g.appendChild(text);
        exitsGroup.appendChild(g);
    });

    updateGuestPanel(floor);
    updateHeatmap();
    pathLine.setAttribute("d", "");
    guestLocator.style.display = "none";
}

function addRoom(x, y, w, h, id) {
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", x); rect.setAttribute("y", y);
    rect.setAttribute("width", w); rect.setAttribute("height", h);
    rect.setAttribute("class", "map-room");
    rect.setAttribute("data-room", id);
    
    const cx = x + w/2;
    const cy = y + h/2;
    
    let corrX = cx, corrY = cy;
    if(y < 100) corrY = 120; // top outer
    else if(y > 450) corrY = 480; // bottom outer
    else if(x < 100) corrX = 120; // left outer
    else if(x > 650) corrX = 680; // right outer
    else if(y > 150 && y < 250) corrY = 230; // top inner
    else if(y > 300 && y < 400) corrY = 370; // bottom inner
    else if(x > 150 && x < 250) corrX = 230; // left inner
    else if(x > 500 && x < 600) corrX = 570; // right inner

    roomsData.push({ id, cx, cy, corrX, corrY });

    const heat = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    heat.setAttribute("x", x); heat.setAttribute("y", y);
    heat.setAttribute("width", w); heat.setAttribute("height", h);
    heat.setAttribute("class", "heatmap-overlay");
    heat.id = `heat-${id}`;
    heatmapGroup.appendChild(heat);

    rect.addEventListener('click', () => selectRoom(id, cx, cy, corrX, corrY));
    roomsGroup.appendChild(rect);
}

function updateGuestPanel(floor) {
    if (!currentFloorDisplay) return;
    currentFloorDisplay.innerText = floor;
    guestListContainer.innerHTML = '';
    const allGuests = getGuests();
    const floorGuests = allGuests.filter(g => g.floor === floor);
    
    if(floorGuests.length === 0) {
        guestListContainer.innerHTML = '<p style="opacity:0.5;text-align:center;">No guests checked in on this floor.</p>';
        return;
    }

    floorGuests.forEach(g => {
        const div = document.createElement('div');
        div.className = `guest-item ${g.status.toLowerCase()}`;
        div.innerHTML = `
            <div class="guest-item-title"><span>${g.name}</span> <span>Room ${g.room}</span></div>
            <div style="opacity:0.7; font-size:0.8rem;">Status: ${g.status} | ID: ${g.guestId}</div>
        `;
        guestListContainer.appendChild(div);
    });
}

function updateHeatmap() {
    if (!heatmapToggle) return;
    const show = heatmapToggle.checked;
    const floor = floorSelect.value;
    const floorGuests = getGuests().filter(g => g.floor === floor);
    
    roomsData.forEach(r => {
        const heatEl = document.getElementById(`heat-${r.id}`);
        if (heatEl) {
            if(show) {
                const guestsInRoom = floorGuests.filter(g => g.room === r.id).length;
                heatEl.style.opacity = Math.min(guestsInRoom * 0.3, 0.8);
            } else {
                heatEl.style.opacity = 0;
            }
        }
    });
}

if (heatmapToggle) heatmapToggle.addEventListener('change', updateHeatmap);
if (floorSelect) floorSelect.addEventListener('change', generateFloorMap);

function selectRoom(id, cx, cy, corrX, corrY) {
    guestLocator.setAttribute('cx', cx);
    guestLocator.setAttribute('cy', cy);
    guestLocator.style.display = "block";

    let nearestExit = exitsData[0];
    let minDist = Infinity;
    exitsData.forEach(ex => {
        const d = Math.sqrt(Math.pow(ex.x - corrX, 2) + Math.pow(ex.y - corrY, 2));
        if(d < minDist) { minDist = d; nearestExit = ex; }
    });

    const d = `M ${cx} ${cy} L ${corrX} ${corrY} L ${nearestExit.x} ${corrY} L ${nearestExit.x} ${nearestExit.y}`;
    pathLine.setAttribute("d", d);
}

// Init Map
if (document.getElementById('hotel-svg')) generateFloorMap();
