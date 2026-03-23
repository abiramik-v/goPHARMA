document.addEventListener('DOMContentLoaded', () => {
    const authButtonsContainer = document.querySelector('.auth-buttons');
    if (!authButtonsContainer) return;

    const user = localStorage.getItem('gopharma_user');
    if (user) {
        authButtonsContainer.innerHTML = `
            <a href="profile.html" style="margin-right: 1.5rem; font-weight: 600; color: var(--primary); text-decoration: none; display: inline-flex; align-items: center; gap: 0.5rem; transition: color 0.3s; padding: 0.5rem; border-radius: 0.5rem;">
                <i class="fa-solid fa-circle-user" style="font-size: 1.25rem;"></i> ${user}
            </a>
            <button class="btn-login" onclick="logout()" style="padding: 0.5rem 1rem; border: 1px solid var(--primary); border-radius: 9999px;">Logout</button>
        `;
    }
});

window.logout = function() {
    localStorage.removeItem('gopharma_user');
    window.location.href = 'index.html';
};
