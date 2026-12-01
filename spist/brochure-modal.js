// Brochure Modal Functionality

document.addEventListener('DOMContentLoaded', () => {
    // Create modal HTML
    const modalHTML = `
        <div id="brochureModal" class="brochure-modal">
            <div class="brochure-modal-content">
                <div class="brochure-modal-header">
                    <h2>
                        <i class="fas fa-file-pdf"></i>
                        Select Campus Brochure
                    </h2>
                    <button class="brochure-close" onclick="closeBrochureModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="brochure-options">
                    <a href="../brochures/anabu-preview.html" class="brochure-option">
                        <div class="brochure-option-header">
                            <div class="brochure-option-icon">
                                <i class="fas fa-building"></i>
                            </div>
                            <div class="brochure-option-info">
                                <div class="brochure-option-title">
                                    Anabu Campus
                                    <span class="brochure-option-badge">Main Campus</span>
                                </div>
                            </div>
                        </div>
                        <p class="brochure-option-desc">
                            View the complete brochure for SPIST Anabu Campus featuring our programs, facilities, and achievements.
                        </p>
                        <div class="brochure-option-arrow">
                            View Preview <i class="fas fa-arrow-right"></i>
                        </div>
                    </a>
                    
                    <a href="../brochures/carsadangbago-preview.html" class="brochure-option">
                        <div class="brochure-option-header">
                            <div class="brochure-option-icon">
                                <i class="fas fa-school"></i>
                            </div>
                            <div class="brochure-option-info">
                                <div class="brochure-option-title">
                                    Carsadang Bago Campus
                                    <span class="brochure-option-badge">Branch Campus</span>
                                </div>
                            </div>
                        </div>
                        <p class="brochure-option-desc">
                            Explore the brochure for SPIST Carsadang Bago Campus with information about our Tech-Vocational programs.
                        </p>
                        <div class="brochure-option-arrow">
                            View Preview <i class="fas fa-arrow-right"></i>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    `;
    
    // Append modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Close modal when clicking outside
    const modal = document.getElementById('brochureModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeBrochureModal();
            }
        });
    }
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeBrochureModal();
        }
    });
});

function openBrochureModal(event) {
    if (event) {
        event.preventDefault();
    }
    const modal = document.getElementById('brochureModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeBrochureModal() {
    const modal = document.getElementById('brochureModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Make functions available globally
window.openBrochureModal = openBrochureModal;
window.closeBrochureModal = closeBrochureModal;
