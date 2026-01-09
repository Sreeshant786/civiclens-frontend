const BASE_URL = 'https://civiclens-backend-w2bw.onrender.com';

document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    setInterval(loadDashboard, 5000); // refresh every 5 seconds
});

async function loadDashboard() {
    try {
        const response = await fetch(`${BASE_URL}/api/admin/complaints`);
        if (!response.ok) throw new Error("Server response was not ok");

        const data = await response.json();
        updateStats(data);
        renderComplaints(data);

    } catch (error) {
        console.error("Dashboard Load Error:", error);
        const list = document.getElementById('complaintsList');
        if (list) {
            list.innerHTML = `<p style="color:red; padding: 20px;">
                Cannot connect to backend. Please check your service.
            </p>`;
        }
    }
}

function updateStats(data) {
    document.getElementById('totalCount').innerText = data.length;

    const highPriorityCount = data.filter(item => item.category === 'Pothole').length;
    document.getElementById('highPriority').innerText = highPriorityCount;

    const counts = { "Pothole": 0, "Garbage/Waste": 0, "Water Leakage": 0, "Street Light": 0, "Drainage Issue": 0 };
    data.forEach(item => { if (counts.hasOwnProperty(item.category)) counts[item.category]++; });

    const container = document.getElementById('categoryContainer');
    if (!container) return;
    container.innerHTML = ''; 

    for (const [cat, count] of Object.entries(counts)) {
        const percentage = data.length > 0 ? (count / data.length) * 100 : 0;
        container.innerHTML += `
            <div class="cat-item" style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 8px;">
                    <span style="font-weight: 500;">${cat}</span>
                    <span style="color: #64748b;">${count}</span>
                </div>
                <div class="progress-bg" style="background: #f1f5f9; height: 8px; border-radius: 10px; overflow: hidden;">
                    <div class="progress-fill" style="background: #2563eb; width: ${percentage}%; height: 100%;"></div>
                </div>
            </div>`;
    }
}

function renderComplaints(data) {
    const list = document.getElementById('complaintsList');
    if (!list) return;
    list.innerHTML = '';

    if (data.length === 0) {
        list.innerHTML = "<p style='padding:20px; color:#64748b;'>No complaints found.</p>";
        return;
    }

    data.forEach(item => {
        const date = item.date ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today';

        list.innerHTML += `
            <div class="complaint-item">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                        <span style="font-weight: 600; font-size: 1.1rem;">${item.category || 'General'}</span>
                        ${item.category === 'Pothole' ? '<span class="badge badge-high">⚠️ High</span>' : '<span class="badge" style="background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem;">Normal</span>'}
                    </div>
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <span class="status-pill">${item.status || 'In Progress'}</span>
                        <button onclick="deleteReport('${item._id}')" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-size:1.2rem;">⋮</button>
                    </div>
                </div>
                <p style="color: #475569; font-size: 0.95rem; margin-bottom: 15px;">${item.description || 'No description'}</p>
                <div style="display: flex; gap: 20px; font-size: 0.85rem; color: #94a3b8;">
                    <span>📍 ${item.location || 'Unknown Location'}</span>
                    <span>📅 ${date}</span>
                    <span>👤 ${item.name || 'Anonymous'}</span>
                </div>
            </div>`;
    });
}

async function deleteReport(id) {
    if(confirm("Delete this complaint?")) {
        try {
            await fetch(`${BASE_URL}/api/admin/complaints/${id}`, { method: 'DELETE' });
            loadDashboard(); 
        } catch (error) {
            console.error("Delete Error:", error);
        }
    }
}
