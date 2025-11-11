// API Base URL - Change this to your backend URL
const API_BASE_URL = 'http://localhost:8000/api';

let allComplaints = [];

async function loadComplaints() {
    try {
        const response = await fetch(`${API_BASE_URL}/complaints`);
        const data = await response.json();
        allComplaints = data;
        renderComplaints(allComplaints);
        await loadStats();
    } catch (error) {
        console.error('Error loading complaints:', error);
        document.getElementById('complaintsTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <p style="color: #f5576c;">Failed to load complaints. Make sure backend is running!</p>
                </td>
            </tr>
        `;
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        const stats = await response.json();
        
        document.getElementById('totalComplaints').textContent = stats.total;
        document.getElementById('pendingComplaints').textContent = stats.pending;
        document.getElementById('resolvedComplaints').textContent = stats.resolved;
        
        const rate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
        document.getElementById('resolutionRate').textContent = rate + '%';
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function renderComplaints(complaints) {
    const tbody = document.getElementById('complaintsTableBody');
    
    if (complaints.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <p>No complaints found</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = complaints.map(c => `
        <tr>
            <td><span class="badge badge-id">#${c.id}</span></td>
            <td>${c.user_name}</td>
            <td><span class="badge badge-category">${c.category}</span></td>
            <td class="complaint-text">${c.text}</td>
            <td>${c.timestamp}</td>
            <td><span class="badge badge-${c.status.toLowerCase()}">${c.status}</span></td>
        </tr>
    `).join('');
}

function filterComplaints() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    const filtered = allComplaints.filter(c => {
        const matchesSearch = c.text.toLowerCase().includes(searchTerm) || 
                            c.user_name.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || c.category === categoryFilter;
        const matchesStatus = !statusFilter || c.status === statusFilter;
        
        return matchesSearch && matchesCategory && matchesStatus;
    });

    renderComplaints(filtered);
}

document.getElementById('searchInput').addEventListener('input', filterComplaints);
document.getElementById('categoryFilter').addEventListener('change', filterComplaints);
document.getElementById('statusFilter').addEventListener('change', filterComplaints);

document.getElementById('refreshBtn').addEventListener('click', () => {
    document.getElementById('refreshBtn').innerHTML = '<span>⏳ Loading...</span>';
    loadComplaints().then(() => {
        document.getElementById('refreshBtn').innerHTML = '<span>🔄 Refresh</span>';
    });
});

// Load complaints on page load
loadComplaints();