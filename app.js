// Mock Data Simulation with 1-week Timeline
const NOW = new Date();
const ONE_DAY = 1000 * 60 * 60 * 24;

const INSTA_DATA = [
    {
        id: 1,
        title: "프리미엄 세라믹 스킨케어 세트 (5종)",
        influencer: "@beauty_guru",
        category: "beauty",
        currentPrice: "89,000",
        originalPrice: "145,000",
        discount: "38%",
        imageUrl: "assets/skincare.png",
        startTime: new Date(NOW.getTime() - ONE_DAY * 1).toISOString(), // Started yesterday
        endTime: new Date(NOW.getTime() + ONE_DAY * 1.5).toISOString(),
        link: "https://instagram.com"
    },
    {
        id: 2,
        title: "오버사이즈 헤비웨이트 스웨트셔츠",
        influencer: "@fashion_lee",
        category: "fashion",
        currentPrice: "42,000",
        originalPrice: "68,000",
        discount: "38%",
        imageUrl: "assets/hoodie.png",
        startTime: new Date(NOW.getTime() - ONE_DAY * 3).toISOString(), // Started 3 days ago
        endTime: new Date(NOW.getTime() - ONE_DAY * 0.5).toISOString(), // Ended 12h ago
        link: "https://instagram.com"
    },
    {
        id: 4,
        title: "미니멀리스트 무선 LED 무드등",
        influencer: "@living_well",
        category: "living",
        currentPrice: "34,500",
        originalPrice: "55,000",
        discount: "37%",
        imageUrl: "assets/mood_light.png",
        startTime: new Date(NOW.getTime() + ONE_DAY * 1).toISOString(), // Starts tomorrow
        endTime: new Date(NOW.getTime() + ONE_DAY * 3).toISOString(),
        link: "https://instagram.com"
    },
    {
        id: 5,
        title: "고농축 프로폴리스 앰플 30ml",
        influencer: "@skin_master",
        category: "beauty",
        currentPrice: "27,000",
        originalPrice: "45,000",
        discount: "40%",
        imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800",
        startTime: new Date(NOW.getTime() - ONE_DAY * 0.1).toISOString(), // Started 2h ago
        endTime: new Date(NOW.getTime() + ONE_DAY * 0.5).toISOString(),
        link: "https://instagram.com"
    }
];

const YOUTUBE_DATA = [
    {
        id: 101,
        title: "[LIVE] 캠핑 마니아를 위한 올인원 키친 세트",
        influencer: "캠핑탐험대",
        category: "living",
        currentPrice: "159,000",
        originalPrice: "220,000",
        discount: "27%",
        imageUrl: "https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?q=80&w=800",
        startTime: new Date(NOW.getTime() - ONE_DAY * 0.05).toISOString(), // Started 1h ago
        endTime: new Date(NOW.getTime() + ONE_DAY * 0.2).toISOString(),
        link: "https://youtube.com",
        isLive: true
    },
    {
        id: 102,
        title: "역대급 가성비 무선 청소기 V12 프로",
        influencer: "테크리뷰TV",
        category: "living",
        currentPrice: "289,000",
        originalPrice: "450,000",
        discount: "35%",
        imageUrl: "https://images.unsplash.com/photo-1558317374-067fb5f30001?q=80&w=800",
        startTime: new Date(NOW.getTime() + ONE_DAY * 2).toISOString(), // Starts in 2 days
        endTime: new Date(NOW.getTime() + ONE_DAY * 5).toISOString(),
        link: "https://youtube.com",
        isLive: false
    }
];

// State
let currentFilter = 'all';
let currentStatus = 'all';
let searchQuery = '';
let currentUser = null;

// Elements
const instaGrid = document.getElementById('insta-grid');
const youtubeGrid = document.getElementById('youtube-grid');
const searchInput = document.getElementById('search-input');
const categoryChips = document.querySelectorAll('#category-chips .chip');
const statusChips = document.querySelectorAll('#status-chips .chip');
const sortSelect = document.getElementById('sort-select');
const activeDealsCount = document.getElementById('active-deals-count');

// Initialize
function init() {
    setTimeout(() => {
        filterAndRender();
        startTimers();
    }, 800);

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        filterAndRender();
    });

    categoryChips.forEach(chip => {
        chip.addEventListener('click', () => {
            categoryChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentFilter = chip.dataset.category;
            filterAndRender();
        });
    });

    statusChips.forEach(chip => {
        chip.addEventListener('click', () => {
            statusChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentStatus = chip.dataset.status;
            filterAndRender();
        });
    });

    sortSelect.addEventListener('change', filterAndRender);

    // Login Modal Listeners (Keep existing)
    const loginModal = document.getElementById('login-modal');
    const loginBtn = document.getElementById('login-btn');
    const closeModal = document.querySelector('.close-modal');
    if (loginBtn) {
        loginBtn.onclick = () => loginModal.style.display = 'block';
        closeModal.onclick = () => loginModal.style.display = 'none';
        window.onclick = (e) => { if (e.target == loginModal) loginModal.style.display = 'none'; };
    }

    document.getElementById('login-kakao').onclick = () => simulateLogin('카카오 유저', 'user', 'kakao');
    document.getElementById('login-naver').onclick = () => simulateLogin('네이버 유저', 'user', 'naver');
    document.getElementById('login-google').onclick = () => simulateLogin('구글 유저', 'user', 'google');
    document.getElementById('login-admin').onclick = () => simulateLogin('관리자', 'admin', 'admin');
    document.getElementById('logout-btn').onclick = logout;

    document.getElementById('nav-feed').onclick = (e) => { e.preventDefault(); showView('feed'); };
    document.getElementById('nav-admin').onclick = (e) => { e.preventDefault(); showView('admin'); };
}

// Status Helper
function getItemStatus(item) {
    const now = new Date();
    const start = new Date(item.startTime);
    const end = new Date(item.endTime);

    if (now < start) return 'upcoming';
    if (now > end) return 'ended';
    return 'live';
}

// Filtering and Sorting
function getFilteredItems(data) {
    let filtered = data.filter(item => {
        const status = getItemStatus(item);
        const matchesFilter = currentFilter === 'all' || item.category === currentFilter;
        const matchesStatus = currentStatus === 'all' || status === currentStatus;
        const matchesSearch = item.title.toLowerCase().includes(searchQuery) || 
                             item.influencer.toLowerCase().includes(searchQuery);
        return matchesFilter && matchesStatus && matchesSearch;
    });

    const sortBy = sortSelect.value;
    if (sortBy === 'ending-soon') {
        filtered.sort((a, b) => new Date(a.endTime) - new Date(b.endTime));
    } else if (sortBy === 'discount') {
        filtered.sort((a, b) => parseInt(b.discount) - parseInt(a.discount));
    } else {
        filtered.sort((a, b) => b.id - a.id);
    }
    return filtered;
}

function filterAndRender() {
    const filteredInsta = getFilteredItems(INSTA_DATA);
    const filteredYoutube = getFilteredItems(YOUTUBE_DATA);

    renderGrid(instaGrid, filteredInsta, 'insta');
    renderGrid(youtubeGrid, filteredYoutube, 'youtube');
    
    activeDealsCount.innerText = filteredInsta.length + filteredYoutube.length;
}

// Rendering
function renderGrid(grid, items, type) {
    if (items.length === 0) {
        grid.innerHTML = `<div class="loader"><p>해당하는 상품이 없습니다.</p></div>`;
        return;
    }

    grid.innerHTML = items.map(item => {
        const status = getItemStatus(item);
        const cardClass = `item-card ${status}`;
        let statusBadge = "";
        let timerLabel = "";
        let timerTarget = item.endTime;

        if (status === 'live') {
            statusBadge = type === 'youtube' && item.isLive ? 
                '<div class="badge badge-live">LIVE</div>' : 
                '<div class="badge badge-discount">진행 중</div>';
            timerLabel = "마감";
        } else if (status === 'upcoming') {
            statusBadge = '<div class="badge badge-upcoming">공구 예정</div>';
            timerLabel = "시작";
            timerTarget = item.startTime;
        } else {
            statusBadge = '<div class="badge badge-ended">공구 종료</div>';
            timerLabel = "종료됨";
        }

        return `
            <div class="${cardClass}" data-id="${item.id}">
                <div class="item-image-wrapper">
                    <div class="badge badge-discount" style="top:1rem; right:1rem;">${item.discount} OFF</div>
                    ${statusBadge}
                    <img src="${item.imageUrl}" alt="${item.title}">
                    <div class="badge badge-timer" data-endtime="${timerTarget}" data-status="${status}">
                        <i class="far fa-clock"></i>
                        <span class="timer-text">${status === 'ended' ? '종료됨' : '00:00:00'}</span>
                    </div>
                </div>
                <div class="item-content">
                    <div class="influencer-info">
                        <div class="influencer-avatar">
                            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(item.influencer)}&background=random" alt="avatar">
                        </div>
                        <span class="influencer-name">${item.influencer}</span>
                    </div>
                    <h3 class="item-title">${item.title}</h3>
                    <div class="price-info">
                        <span class="current-price">₩${item.currentPrice}</span>
                        <span class="original-price">₩${item.originalPrice}</span>
                    </div>
                    <div class="card-footer">
                        <button class="btn-primary ${type === 'youtube' ? 'youtube-btn' : ''}" 
                                ${status === 'ended' ? 'disabled' : ''}
                                onclick="window.open('${item.link}', '_blank')">
                            ${status === 'upcoming' ? '알림 신청하기' : (status === 'ended' ? '공구 종료' : (type === 'youtube' ? '유튜브 라이브 보기' : '인스타그램에서 보기'))}
                            <i class="fas fa-external-link-alt"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function startTimers() {
    setInterval(updateTimers, 1000);
}

function updateTimers() {
    const timerElements = document.querySelectorAll('.badge-timer');
    timerElements.forEach(el => {
        const status = el.dataset.status;
        if (status === 'ended') return;

        const targetTime = new Date(el.dataset.endtime).getTime();
        const now = new Date().getTime();
        const distance = targetTime - now;
        const textEl = el.querySelector('.timer-text');
        
        if (distance < 0) {
            // Re-render to update status if a timer hits zero
            filterAndRender();
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        let timeStr = status === 'upcoming' ? "시작까지 " : "";
        if (days > 0) timeStr += `${days}일 `;
        timeStr += `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        textEl.innerHTML = timeStr;
    });
}

function simulateLogin(name, type, platform) {
    currentUser = { name, type, platform };
    loginModal.style.display = 'none';
    updateLoginUI();
    if (type === 'admin') {
        renderAdminDashboard();
    }
}

function logout() {
    currentUser = null;
    updateLoginUI();
    showView('feed');
}

function updateLoginUI() {
    if (currentUser) {
        loginBtn.style.display = 'none';
        userProfile.style.display = 'flex';
        document.getElementById('user-name').innerText = currentUser.name;
        document.getElementById('user-avatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random`;
        
        if (currentUser.type === 'admin') {
            navAdmin.style.display = 'inline-block';
        } else {
            navAdmin.style.display = 'none';
        }
    } else {
        loginBtn.style.display = 'block';
        userProfile.style.display = 'none';
        navAdmin.style.display = 'none';
    }
}

function showView(view) {
    if (view === 'admin') {
        adminSection.style.display = 'block';
        mainFeedContent.style.display = 'none';
        navAdmin.classList.add('active');
        navFeed.classList.remove('active');
    } else {
        adminSection.style.display = 'none';
        mainFeedContent.style.display = 'block';
        navAdmin.classList.remove('active');
        navFeed.classList.add('active');
    }
}

// Admin Dashboard Logic
function renderAdminDashboard() {
    const mockUsers = [
        { name: "김철수", platform: "kakao", date: "2026-04-29 14:20", status: "Active" },
        { name: "이영희", platform: "naver", date: "2026-04-29 13:45", status: "Active" },
        { name: "박지성", platform: "google", date: "2026-04-29 12:10", status: "Idle" },
        { name: "최미나", platform: "kakao", date: "2026-04-29 11:30", status: "Active" },
        { name: "정우성", platform: "google", date: "2026-04-29 10:05", status: "Active" }
    ];

    const tableBody = document.getElementById('admin-user-table-body');
    tableBody.innerHTML = mockUsers.map(user => `
        <tr>
            <td style="display: flex; align-items: center; gap: 10px;">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random" style="width:24px; height:24px; border-radius:50%;">
                ${user.name}
            </td>
            <td><span class="platform-badge badge-${user.platform}">${user.platform.toUpperCase()}</span></td>
            <td>${user.date}</td>
            <td><span class="status-indicator"></span>${user.status}</td>
        </tr>
    `).join('');
}

// Filtering and Sorting
function getFilteredItems(data) {
    let filtered = data.filter(item => {
        const matchesFilter = currentFilter === 'all' || item.category === currentFilter;
        const matchesSearch = item.title.toLowerCase().includes(searchQuery) || 
                             item.influencer.toLowerCase().includes(searchQuery);
        return matchesFilter && matchesSearch;
    });

    const sortBy = sortSelect.value;
    if (sortBy === 'ending-soon') {
        filtered.sort((a, b) => new Date(a.endTime) - new Date(b.endTime));
    } else if (sortBy === 'discount') {
        filtered.sort((a, b) => parseInt(b.discount) - parseInt(a.discount));
    } else {
        filtered.sort((a, b) => b.id - a.id);
    }
    return filtered;
}

function filterAndRender() {
    const filteredInsta = getFilteredItems(INSTA_DATA);
    const filteredYoutube = getFilteredItems(YOUTUBE_DATA);

    renderGrid(instaGrid, filteredInsta, 'insta');
    renderGrid(youtubeGrid, filteredYoutube, 'youtube');
    
    activeDealsCount.innerText = filteredInsta.length + filteredYoutube.length;
}

// Rendering
function renderGrid(grid, items, type) {
    if (items.length === 0) {
        grid.innerHTML = `
            <div class="loader">
                <p>검색 결과가 없습니다.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = items.map(item => `
        <div class="item-card" data-id="${item.id}">
            <div class="item-image-wrapper">
                <div class="badge badge-discount">${item.discount} OFF</div>
                ${item.isLive ? '<div class="badge" style="background:red; left:1rem; right:auto;">LIVE</div>' : ''}
                <img src="${item.imageUrl}" alt="${item.title}">
                <div class="badge badge-timer ${type === 'youtube' ? 'youtube-badge-timer' : ''}" data-endtime="${item.endTime}">
                    <i class="far fa-clock"></i>
                    <span class="timer-text">00:00:00</span>
                </div>
            </div>
            <div class="item-content">
                <div class="influencer-info">
                    <div class="influencer-avatar">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(item.influencer)}&background=random" alt="avatar">
                    </div>
                    <span class="influencer-name">${item.influencer}</span>
                </div>
                <h3 class="item-title">${item.title}</h3>
                <div class="price-info">
                    <span class="current-price">₩${item.currentPrice}</span>
                    <span class="original-price">₩${item.originalPrice}</span>
                </div>
                <div class="card-footer">
                    <button class="btn-primary ${type === 'youtube' ? 'youtube-btn' : ''}" onclick="window.open('${item.link}', '_blank')">
                        ${type === 'youtube' ? '유튜브 라이브 보기' : '인스타그램에서 보기'}
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Timer Logic
function startTimers() {
    setInterval(updateTimers, 1000);
}

function updateTimers() {
    const timerElements = document.querySelectorAll('.badge-timer');
    timerElements.forEach(el => {
        const endTime = new Date(el.dataset.endtime).getTime();
        const now = new Date().getTime();
        const distance = endTime - now;

        const textEl = el.querySelector('.timer-text');
        
        if (distance < 0) {
            textEl.innerHTML = "마감됨";
            el.style.background = "rgba(248, 113, 113, 0.8)";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        let timeStr = "";
        if (days > 0) timeStr += `${days}일 `;
        timeStr += `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        textEl.innerHTML = timeStr;

        // Visual warning for low time
        if (distance < 1000 * 60 * 60 * 6) { // 6 hours
            el.style.background = "rgba(251, 191, 36, 0.8)";
        }
    });
}

function updateStats() {
    activeDealsCount.innerText = items.length;
}

// Run
init();
