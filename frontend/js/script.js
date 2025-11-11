// API Base URL - Change this to your backend URL
const API_BASE_URL = 'http://localhost:8000/api';

let typingTimer;
let searchDelay = 800; // milliseconds
let selectedSimilarComplaint = null;

const complaintTextarea = document.getElementById('complaintText');
const suggestionsContainer = document.getElementById('suggestionsContainer');
const suggestionsList = document.getElementById('suggestionsList');
const submitBtn = document.getElementById('submitBtn');
const clearBtn = document.getElementById('clearBtn');
const complaintForm = document.getElementById('complaintForm');
const charCount = document.getElementById('charCount');

// Character counter
complaintTextarea.addEventListener('input', function() {
    const length = this.value.length;
    charCount.textContent = length;
    
    // Clear timer
    clearTimeout(typingTimer);
    
    // Hide suggestions if text is empty
    if (length === 0) {
        suggestionsContainer.style.display = 'none';
        selectedSimilarComplaint = null;
        return;
    }
    
    // Start timer for search
    if (length > 10) {
        typingTimer = setTimeout(searchSimilarComplaints, searchDelay);
    }
});

// Search for similar complaints
async function searchSimilarComplaints() {
    const text = complaintTextarea.value.trim();
    
    if (!text || text.length < 10) {
        suggestionsContainer.style.display = 'none';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/search_similar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });
        
        const data = await response.json();
        
        if (data.length > 0) {
            displaySuggestions(data);
        } else {
            suggestionsContainer.style.display = 'none';
        }
    } catch (error) {
        console.error('Error searching similar complaints:', error);
    }
}

// Display suggestions
function displaySuggestions(suggestions) {
    suggestionsList.innerHTML = '';
    
    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        
        const similarityPercent = (suggestion.similarity * 100).toFixed(0);
        
        item.innerHTML = `
            <div class="suggestion-header">
                <div class="suggestion-meta">
                    <span class="suggestion-badge">${suggestion.category}</span>
                    <span class="suggestion-badge">${suggestion.user_name}</span>
                </div>
                <span class="similarity-score">${similarityPercent}% match</span>
            </div>
            <div class="suggestion-text">${suggestion.text}</div>
        `;
        
        item.addEventListener('click', () => {
            selectSimilarComplaint(suggestion, item);
        });
        
        suggestionsList.appendChild(item);
    });
    
    suggestionsContainer.style.display = 'block';
}

// Select a similar complaint
function selectSimilarComplaint(complaint, element) {
    selectedSimilarComplaint = complaint;
    
    // Highlight selected item
    const items = document.querySelectorAll('.suggestion-item');
    items.forEach(item => {
        item.style.borderColor = 'transparent';
    });
    element.style.borderColor = 'var(--success)';
    
    // Show modal
    document.getElementById('existingMessage').textContent = 
        `You selected an existing complaint by ${complaint.user_name}. This issue has already been reported. No need to submit again!`;
    document.getElementById('existingModal').style.display = 'flex';
}

// Form submission
complaintForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const userName = document.getElementById('userName').value.trim();
    const category = document.getElementById('category').value;
    const text = complaintTextarea.value.trim();
    
    if (!userName || !text) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Show loader
    submitBtn.querySelector('.btn-text').style.display = 'none';
    submitBtn.querySelector('.btn-loader').style.display = 'inline';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/add_complaint`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                user_name: userName,
                category: category
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('successMessage').textContent = 
                `Thank you, ${userName}! Your complaint (#${data.id}) has been submitted successfully. We'll look into it soon.`;
            document.getElementById('successModal').style.display = 'flex';
            
            // Reset form
            complaintForm.reset();
            charCount.textContent = '0';
            suggestionsContainer.style.display = 'none';
        } else {
            alert('Failed to submit complaint. Please try again.');
        }
    } catch (error) {
        console.error('Error submitting complaint:', error);
        alert('An error occurred. Please try again.');
    } finally {
        submitBtn.querySelector('.btn-text').style.display = 'inline';
        submitBtn.querySelector('.btn-loader').style.display = 'none';
        submitBtn.disabled = false;
    }
});

// Clear form
clearBtn.addEventListener('click', function() {
    complaintForm.reset();
    charCount.textContent = '0';
    suggestionsContainer.style.display = 'none';
    selectedSimilarComplaint = null;
});

// Close modals
function closeModal() {
    document.getElementById('successModal').style.display = 'none';
}

function closeExistingModal() {
    document.getElementById('existingModal').style.display = 'none';
}

// Close modal on outside click
window.addEventListener('click', function(e) {
    const successModal = document.getElementById('successModal');
    const existingModal = document.getElementById('existingModal');
    
    if (e.target === successModal) {
        closeModal();
    }
    if (e.target === existingModal) {
        closeExistingModal();
    }
});