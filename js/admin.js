// --- Admin Panel ---
const adminLoginView = document.getElementById('admin-login-view');
const adminDashboardView = document.getElementById('admin-dashboard-view');
const adminUser = document.getElementById('admin-user');
const adminPass = document.getElementById('admin-pass');
const adminLoginBtn = document.getElementById('admin-login-btn');
const adminError = document.getElementById('admin-error');
const adminTableBody = document.getElementById('admin-table-body');
const adminCountBadge = document.getElementById('admin-count-badge');
const adminEmptyState = document.getElementById('admin-empty-state');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminClearBtn = document.getElementById('admin-clear-btn');
const adminExportBtn = document.getElementById('admin-export-btn');

if (adminLoginBtn) {
    adminLoginBtn.addEventListener('click', () => {
        if(adminUser.value === 'admin' && adminPass.value === 'safeescape2025') {
            adminLoginView.style.display = 'none';
            adminDashboardView.style.display = 'block';
            adminUser.value = ''; adminPass.value = '';
            adminError.style.display = 'none';
            loadAdminTable();
        } else {
            adminLoginView.classList.remove('shake');
            void adminLoginView.offsetWidth; // trigger reflow
            adminLoginView.classList.add('shake');
            adminError.style.display = 'block';
        }
    });
}

if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', () => {
        adminDashboardView.style.display = 'none';
        adminLoginView.style.display = 'block';
    });
}

function loadAdminTable() {
    if (!adminTableBody) return;
    const contacts = JSON.parse(localStorage.getItem('safeEscape_contacts') || '[]');
    adminTableBody.innerHTML = '';
    adminCountBadge.innerText = contacts.length;
    
    if(contacts.length === 0) {
        adminEmptyState.style.display = 'block';
        return;
    }
    adminEmptyState.style.display = 'none';

    contacts.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).forEach(c => {
        const tr = document.createElement('tr');
        const d = new Date(c.timestamp);
        tr.innerHTML = `
            <td style="font-size:0.85rem; opacity:0.8;">${d.toLocaleDateString()} ${d.toLocaleTimeString([],{hour12:false, hour:'2-digit', minute:'2-digit'})}</td>
            <td style="font-weight:bold;">${c.name}</td>
            <td>Fl: ${c.floor}, Rm: ${c.room}</td>
            <td><span style="background:var(--glass-border); padding:3px 8px; border-radius:12px; font-size:0.8rem;">${c.issueType}</span></td>
            <td style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${c.message}">${c.message}</td>
            <td>${c.phone}</td>
            <td><button class="action-btn" onclick="deleteReportById('${c.id}')" title="Delete">✖</button></td>
        `;
        adminTableBody.appendChild(tr);
    });
}

window.deleteReportById = function(id) {
    let contacts = JSON.parse(localStorage.getItem('safeEscape_contacts') || '[]');
    contacts = contacts.filter(c => c.id !== id);
    localStorage.setItem('safeEscape_contacts', JSON.stringify(contacts));
    loadAdminTable();
};

if (adminClearBtn) {
    adminClearBtn.addEventListener('click', () => {
        if(confirm('Are you sure you want to clear all incident reports? This action cannot be undone.')) {
            localStorage.setItem('safeEscape_contacts', JSON.stringify([]));
            loadAdminTable();
        }
    });
}

if (adminExportBtn) {
    adminExportBtn.addEventListener('click', () => {
        const contacts = JSON.parse(localStorage.getItem('safeEscape_contacts') || '[]');
        if(contacts.length === 0) return alert('No data to export.');
        
        const headers = ['ID', 'Timestamp', 'Name', 'Room', 'Floor', 'Phone', 'Issue Type', 'Message'];
        const csvRows = [headers.join(',')];
        
        contacts.forEach(c => {
            const values = [
                c.id, c.timestamp, `"${c.name}"`, c.room, c.floor, c.phone, c.issueType, `"${c.message.replace(/"/g, '""')}"`
            ];
            csvRows.push(values.join(','));
        });
        
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `safeescape_reports_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
}
