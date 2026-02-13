// OMDb API – works with Live Server only (no Java needed). Doc: http://www.omdbapi.com/?apikey=[yourkey]&
const OMDB_API_KEY = '3aecd7f3';
const OMDB_URL = 'https://www.omdbapi.com/';

let searchForm, searchInput, messageEl, resultsEl, detailEl, modalBackdrop, detailModal, sortBar, sortSelect;
let currentMovies = [];

function setMessage(text, isError = false) {
    if (!messageEl) return;
    messageEl.textContent = text;
    messageEl.classList.toggle('error', isError);
    messageEl.classList.toggle('message-visible', !!text);
}

function attachCardListeners() {
    if (!resultsEl) return;
    resultsEl.querySelectorAll('.card').forEach((card) => {
        card.addEventListener('click', () => showDetail(card.dataset.id));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                showDetail(card.dataset.id);
            }
        });
    });
}

function renderMovies(list) {
    if (!resultsEl) return;
    resultsEl.innerHTML = list.map((movie) => `
        <article class="card" data-id="${movie.imdbID}" role="button" tabindex="0">
            <img class="card-poster" src="${movie.Poster !== 'N/A' ? movie.Poster : ''}" alt="" loading="lazy">
            <div class="card-body">
                <h2 class="card-title">${escapeHtml(movie.Title)}</h2>
                <p class="card-year">${escapeHtml(movie.Year)}</p>
            </div>
        </article>
    `).join('');
    attachCardListeners();
}

function sortMovies(list, value) {
    const sorted = [...list];
    switch (value) {
        case 'title-asc':
            sorted.sort((a, b) => (a.Title || '').localeCompare(b.Title || ''));
            break;
        case 'year-desc':
            sorted.sort((a, b) => (b.Year || '').localeCompare(a.Year || ''));
            break;
        case 'year-asc':
            sorted.sort((a, b) => (a.Year || '').localeCompare(b.Year || ''));
            break;
    }
    return sorted;
}

function setLoading(loading) {
    if (searchForm) searchForm.classList.toggle('loading', loading);
}

async function search(query, page = 1) {
    if (!query.trim()) {
        setMessage('Enter a movie title.');
        return;
    }
    setMessage('Searching...', false);
    setLoading(true);
    resultsEl.innerHTML = '';
    closeModal();

    try {
        const url = `${OMDB_URL}?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query.trim())}&page=${page}&r=json`;
        const res = await fetch(url);
        let data;
        try {
            data = await res.json();
        } catch (e) {
            setMessage('Invalid response from server.', true);
            setLoading(false);
            return;
        }

        if (!res.ok) {
            setMessage('Search failed. Try again.', true);
            setLoading(false);
            return;
        }

        if (data.Response === 'False') {
            const errMsg = data.Error || 'No results found.';
            setMessage(errMsg + (errMsg.toLowerCase().includes('key') ? ' Check your key in index.js and in application.properties.' : ''), true);
            setLoading(false);
            return;
        }

        const list = data.Search || [];
        currentMovies = list;
        setMessage(list.length ? '' : 'No results.');
        sortBar?.classList.toggle('hidden', !list.length);
        if (sortSelect) sortSelect.value = 'title-asc';
        renderMovies(sortMovies(currentMovies, 'title-asc'));
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        setMessage('Network error. Open this page with Live Server (right‑click index.html → Open with Live Server).', true);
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
    if (modalBackdrop) {
        modalBackdrop.classList.add('hidden');
        modalBackdrop.setAttribute('aria-hidden', 'true');
    }
    if (detailModal) detailModal.classList.add('hidden');
}

function openModal() {
    if (modalBackdrop) {
        modalBackdrop.classList.remove('hidden');
        modalBackdrop.setAttribute('aria-hidden', 'false');
    }
    if (detailModal) detailModal.classList.remove('hidden');
}

async function showDetail(imdbId) {
    setMessage('Loading...');
    closeModal();

    try {
        const url = `${OMDB_URL}?apikey=${OMDB_API_KEY}&i=${encodeURIComponent(imdbId)}&r=json&plot=full`;
        const res = await fetch(url);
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

function init() {
    searchForm = document.getElementById('searchForm');
    searchInput = document.getElementById('searchInput');
    messageEl = document.getElementById('message');
    resultsEl = document.getElementById('results');
    detailEl = document.getElementById('detail');
    modalBackdrop = document.getElementById('modalBackdrop');
    detailModal = document.getElementById('detailModal');
    sortBar = document.getElementById('sortBar');
    sortSelect = document.getElementById('sortSelect');

    if (!searchForm || !resultsEl) return;

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        search(searchInput.value);
    });

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            const sorted = sortMovies(currentMovies, sortSelect.value);
            renderMovies(sorted);
        });
    }

    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
