/* ============================================================
   RATTLER AI TOOL Directory — scriptn.js
   Author  : MR. Rattler
   Updated : February 2026
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ── 1. DOM ELEMENT CACHE ─────────────────────────────── */
    const allCategories      = document.querySelectorAll('.category');
    const totalCountEl       = document.getElementById('total-count');
    const searchInput        = document.getElementById('toolSearch');
    const backToTopBtn       = document.querySelector('.back-to-top');
    const themeToggleBtn     = document.getElementById('theme-toggle');
    const sidebar            = document.getElementById('sidebar');
    const menuToggle         = document.getElementById('menu-toggle');
    const closeSidebar       = document.getElementById('close-sidebar');
    const sortSelect         = document.getElementById('sort-select');
    const randomBtn          = document.getElementById('random-tool');
    const suggestBtn         = document.getElementById('suggest-tool');
    const modal              = document.getElementById('suggest-modal');
    const closeModal         = document.getElementById('close-modal-btn');
    const submitSuggestion   = document.getElementById('submit-suggestion-btn');

    /* ── 2. UTILITY: TOAST NOTIFICATIONS ─────────────────── */
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerText = message;
        container.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }

    /* ── 3. SEARCH WITH ADVANCED HIGHLIGHTING ────────────── */
    function setupSearch() {
        searchInput.addEventListener('input', debounce(() => {
            const query = searchInput.value.toLowerCase().trim();
            let visibleCount = 0;

            allCategories.forEach(cat => {
                const tools = cat.querySelectorAll('li');
                let catHasResults = false;

                tools.forEach(tool => {
                    const link = tool.querySelector('a');
                    const text = link.textContent.toLowerCase();
                    
                    if (text.includes(query)) {
                        tool.style.display = 'block';
                        catHasResults = true;
                        visibleCount++;
                        
                        // Apply Highlighting
                        if (query.length > 0) {
                            const regex = new RegExp(`(${query})`, 'gi');
                            const originalText = link.textContent.replace(/<mark.*?>|<\/mark>/g, '');
                            link.innerHTML = originalText.replace(regex, `<mark>$1</mark>`);
                        } else {
                            link.innerHTML = link.textContent; // Clear highlights
                        }
                    } else {
                        tool.style.display = 'none';
                    }
                });
                cat.style.display = catHasResults ? 'block' : 'none';
            });
            totalCountEl.innerText = visibleCount;
        }, 250));
    }

    function debounce(func, delay) {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    /* ── 4. SORTING LOGIC (A-Z / Z-A) ─────────────────────── */
    sortSelect.addEventListener('change', () => {
        const val = sortSelect.value;
        allCategories.forEach(cat => {
            const list = cat.querySelector('ul');
            const items = Array.from(list.children);

            items.sort((a, b) => {
                const nameA = a.textContent.trim().toLowerCase();
                const nameB = b.textContent.trim().toLowerCase();
                if (val === 'az') return nameA.localeCompare(nameB);
                if (val === 'za') return nameB.localeCompare(nameA);
                return 0; // Default order
            });

            items.forEach(item => list.appendChild(item));
        });
    });

    /* ── 5. RANDOMIZER: SURPRISE ME ──────────────────────── */
    randomBtn.addEventListener('click', () => {
        const allLinks = document.querySelectorAll('.category li a');
        const randomTool = allLinks[Math.floor(Math.random() * allLinks.length)];
        
        showToast(`🎲 Opening: ${randomTool.textContent.trim()}...`, 'success');
        setTimeout(() => window.open(randomTool.href, '_blank'), 1000);
    });

    /* ── 6. SIDEBAR & MOBILE MENU ────────────────────────── */
    menuToggle.addEventListener('click', () => sidebar.classList.add('active'));
    closeSidebar.addEventListener('click', () => sidebar.classList.remove('active'));

    // Close sidebar when clicking a link on mobile
    document.querySelectorAll('.cat-filter').forEach(link => {
        link.addEventListener('click', () => {
            sidebar.classList.remove('active');
            document.querySelectorAll('.cat-filter').forEach(b => b.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* ── 7. THEME TOGGLE ─────────────────────────────────── */
    function setupThemeToggle() {
        const savedTheme = localStorage.getItem('rattler-theme') || 'dark';
        document.body.setAttribute('data-theme', savedTheme);
        
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('rattler-theme', newTheme);
            themeToggleBtn.querySelector('.theme-icon').innerText = newTheme === 'dark' ? '☀️' : '🌙';
        });
    }

    /* ── 8. MODAL LOGIC (SUGGEST TOOL) ───────────────────── */
    suggestBtn.onclick = () => modal.classList.add('show');
    closeModal.onclick = () => modal.classList.remove('show');
    
    window.onclick = (event) => {
        if (event.target == modal) modal.classList.remove('show');
    };

    submitSuggestion.onclick = () => {
        const name = document.getElementById('form-name').value;
        if(name) {
            showToast(`🚀 Thank you! "${name}" submitted for review.`, 'success');
            modal.classList.remove('show');
            document.getElementById('suggestion-form').reset();
        } else {
            showToast('Please enter a tool name.', 'error');
        }
    };

    /* ── 9. EXPORT & SHARE ───────────────────────────────── */
    document.getElementById('export-list').addEventListener('click', () => {
        let csv = "Category,Tool Name,URL\n";
        allCategories.forEach(cat => {
            const catName = cat.querySelector('h2').innerText;
            cat.querySelectorAll('li a').forEach(link => {
                csv += `"${catName}","${link.innerText}","${link.href}"\n`;
            });
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Rattler_AI_Directory.csv';
        a.click();
    });

    document.getElementById('share-list').addEventListener('click', async () => {
        try {
            await navigator.share({ title: 'Rattler AI Directory', url: window.location.href });
        } catch {
            navigator.clipboard.writeText(window.location.href);
            showToast('🔗 Link copied to clipboard!', 'success');
        }
    });

    /* ── 10. INIT ────────────────────────────────────────── */
    function init() {
        setupThemeToggle();
        setupSearch();
        
        // Initial Count
        const initialTotal = document.querySelectorAll('.category li').length;
        totalCountEl.innerText = initialTotal;

        // Auto-load Favicons from Google API
        document.querySelectorAll('.category li a').forEach(link => {
            const domain = new URL(link.href).hostname;
            const img = document.createElement('img');
            img.src = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
            img.className = 'tool-icon';
            img.alt = '';
            link.prepend(img);
        });

        // Back to Top Visibility
        window.onscroll = () => {
            if (window.scrollY > 500) backToTopBtn.classList.add('visible');
            else backToTopBtn.classList.remove('visible');
        };
    }

    init();
});