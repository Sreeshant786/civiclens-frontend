const BASE_URL = 'https://civiclens-backend-w2bw.onrender.com';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('reportForm'); 
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('userName').value.trim();
        const category = document.getElementById('categoryInput').value.trim();
        const description = document.getElementById('descInput').value.trim();
        const location = document.getElementById('cityInput').value.trim();

        if (!name || !category || !description) {
            alert("Please fill all required fields: Name, Category, Description");
            return;
        }

        try {
            const response = await fetch(`${BASE_URL}/api/complaints`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, category, description, location })
            });

            const data = await response.json();

            if (response.ok) {
                alert("✅ Complaint submitted successfully!");
                form.reset(); 
            } else {
                alert(`❌ Error: ${data.error}`);
            }

        } catch (error) {
            console.error("Submission Error:", error);
            alert("❌ Could not submit complaint. Check console for details.");
        }
    });
});
