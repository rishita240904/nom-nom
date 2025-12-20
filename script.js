document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let dresses = [];
    let isEditing = false;
    let editingId = null;
    const API_URL = 'http://localhost:3000/api/dresses';

    // --- DOM Elements ---
    const dressForm = document.getElementById('dressForm');
    const dressGrid = document.getElementById('dressGrid');
    const submitBtn = document.getElementById('submitBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const searchBar = document.getElementById('searchBar');
    const toast = document.getElementById('toast');

    // --- Initial Render ---
    fetchDresses();

    // --- Event Listeners ---
    dressForm.addEventListener('submit', handleFormSubmit);
    cancelBtn.addEventListener('click', resetForm);
    searchBar.addEventListener('input', handleSearch);

    // --- Core Functions ---

    async function fetchDresses() {
        try {
            const response = await fetch(API_URL);
            dresses = await response.json();
            renderDresses(dresses);
        } catch (error) {
            console.error('Error fetching dresses:', error);
            showToast('Failed to load collection');
        }
    }

    async function handleFormSubmit(e) {
        e.preventDefault();

        const name = document.getElementById('dressName').value;
        const brand = document.getElementById('dressBrand').value;
        const size = document.getElementById('dressSize').value;
        const color = document.getElementById('dressColor').value;
        const image = document.getElementById('dressImage').value;

        const dressData = { name, brand, size, color, image };

        try {
            if (isEditing) {
                await updateDress(editingId, dressData);
                showToast('Dress updated successfully!');
            } else {
                await addDress(dressData);
                showToast('New dress added to collection!');
            }
            resetForm();
            fetchDresses(); // Refresh list
        } catch (error) {
            console.error('Error saving dress:', error);
            showToast('Failed to save dress');
        }
    }

    async function addDress(dress) {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dress)
        });
    }

    async function updateDress(id, updatedData) {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
    }

    window.deleteDress = async function (id) {
        if (confirm('Are you sure you want to remove this dress from your collection?')) {
            try {
                await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                showToast('Dress removed.');

                // If we were editing the deleted item, reset.
                if (isEditing && editingId === id) {
                    resetForm();
                }
                fetchDresses();
            } catch (error) {
                console.error('Error deleting dress:', error);
                showToast('Failed to delete dress');
            }
        }
    };

    window.editDress = function (id) {
        // We can use the local array to find the item to edit to avoid another network call
        // However, the ID in MongoDB is _id.
        const dress = dresses.find(d => d._id === id);
        if (!dress) return;

        // Populate Form
        document.getElementById('dressId').value = dress._id;
        document.getElementById('dressName').value = dress.name;
        document.getElementById('dressBrand').value = dress.brand;
        document.getElementById('dressSize').value = dress.size;
        document.getElementById('dressColor').value = dress.color;
        document.getElementById('dressImage').value = dress.image;

        // Update UI State
        isEditing = true;
        editingId = id;
        submitBtn.textContent = 'Update Dress';
        cancelBtn.classList.remove('hidden');

        // Scroll to form
        dressForm.scrollIntoView({ behavior: 'smooth' });
    };

    function renderDresses(items) {
        dressGrid.innerHTML = '';

        if (items.length === 0) {
            dressGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666;">No dresses found. Add some to your collection!</p>';
            return;
        }

        items.forEach(dress => {
            const card = document.createElement('div');
            card.className = 'dress-card';
            // Note: MongoDB uses _id
            card.innerHTML = `
                <div class="card-img-container">
                    <img src="${dress.image}" alt="${dress.name}" onerror="this.src='https://via.placeholder.com/300x400?text=No+Image'">
                </div>
                <div class="card-content">
                    <div class="card-brand">${dress.brand}</div>
                    <h3 class="card-title">${dress.name}</h3>
                    <div class="card-details">
                        <span>Size: ${dress.size}</span>
                        <span>Color: ${dress.color}</span>
                    </div>
                    <div class="card-actions">
                        <button onclick="editDress('${dress._id}')" class="btn-icon btn-edit">Edit</button>
                        <button onclick="deleteDress('${dress._id}')" class="btn-icon btn-delete">Delete</button>
                    </div>
                </div>
            `;
            dressGrid.appendChild(card);
        });
    }

    function handleSearch(e) {
        const query = e.target.value.toLowerCase().trim();
        const filtered = dresses.filter(dress => {
            const name = (dress.name || '').toLowerCase();
            const brand = (dress.brand || '').toLowerCase();
            const color = (dress.color || '').toLowerCase();

            return name.includes(query) ||
                brand.includes(query) ||
                color.includes(query);
        });
        renderDresses(filtered);
    }

    function resetForm() {
        dressForm.reset();
        isEditing = false;
        editingId = null;
        submitBtn.textContent = 'Add to Collection';
        cancelBtn.classList.add('hidden');
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.remove('hidden');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
});
