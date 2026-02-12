const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const messageEl = document.getElementById('message');
const resultsEl = document.getElementById('results');
const detailEl = document.getElementById('detail');
const modalBackdrop = document.getElementById('modalBackdrop');
const detailModal = document.getElementById('detailModal');

const API_BASE = '/api';

function setMessage(text, isError = false) {
    messageEl.textContent = text;
    messageEl.classList.toggle('error', isError);
}

function setLoading(loading) {
    searchForm.classList.toggle('loading', loading);
}

async function search(query, page = 1) {
    if (!query.trim()) {
        setMessage('Enter a movie title.');
        return;
    }
    setMessage('Searching...');
    setLoading(true);
    resultsEl.innerHTML = '';
    closeModal();

    try {
        const url = `${API_BASE}/search?q=${encodeURIComponent(query.trim())}&page=${page}`;
        const res = await fetch(url);
        const data = await res.json();

        if (!res.ok) {
            setMessage('Search failed. Try again.', true);
            setLoading(false);
            return;
        }

        if (data.Response === 'False') {
            setMessage(data.Error || 'No results found.');
            setLoading(false);
            return;
        }

        const list = data.Search || [];
        setMessage(list.length ? '' : 'No results.');
        resultsEl.innerHTML = list.map((movie) => `
            <article class="card" data-id="${movie.imdbID}" role="button" tabindex="0">
                <img class="card-poster" src="${movie.Poster !== 'N/A' ? movie.Poster : ''}" alt="" loading="lazy">
                <div class="card-body">
                    <h2 class="card-title">${escapeHtml(movie.Title)}</h2>
                    <p class="card-year">${escapeHtml(movie.Year)}</p>
                </div>
            </article>
        `).join('');

        resultsEl.querySelectorAll('.card').forEach((card) => {
            card.addEventListener('click', () => showDetail(card.dataset.id));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showDetail(card.dataset.id);
                }
            });
        });

        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        setMessage('Network error. Is the Java server running on port 8080?', true);
    } finally {
        setLoading(false);
    }
}

function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
}

function closeModal() {
    modalBackdrop.classList.add('hidden');
    detailModal.classList.add('hidden');
    modalBackdrop.setAttribute('aria-hidden', 'true');
}

function openModal() {
    modalBackdrop.classList.remove('hidden');
    detailModal.classList.remove('hidden');
    modalBackdrop.setAttribute('aria-hidden', 'false');
}

async function showDetail(imdbId) {
    setMessage('Loading...');
    closeModal();

    try {
        const res = await fetch(`${API_BASE}/movie?id=${encodeURIComponent(imdbId)}`);
        const m = await res.json();

        if (!res.ok || m.Response === 'False') {
            setMessage('Could not load movie details.', true);
            return;
        }

        setMessage('');
        detailEl.innerHTML = `
            <div class="detail-header">
                <img class="detail-poster" src="${m.Poster !== 'N/A' ? m.Poster : ''}" alt="">
                <div>
                    <h2 id="detailTitle" class="detail-title">${escapeHtml(m.Title)}</h2>
                    <p class="detail-meta">${escapeHtml(m.Year)} · ${escapeHtml(m.Runtime || '-')} · ${escapeHtml(m.imdbRating !== 'N/A' ? m.imdbRating + ' ★' : '-')}</p>
                </div>
            </div>
            <p class="detail-plot">${escapeHtml(m.Plot || 'No plot available.')}</p>
            <button type="button" class="detail-close">Close</button>
        `;
        openModal();

        detailEl.querySelector('.detail-close').addEventListener('click', closeModal);
    } catch (err) {
        setMessage('Failed to load details.', true);
    }
}

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    search(searchInput.value);
});

modalBackdrop.addEventListener('click', closeModal);
