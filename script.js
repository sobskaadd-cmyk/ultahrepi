const otherIcons = ['⭐', '⭐', '🎈', '🎈', '💖', '💖', '🚀', '🚀', '🐱', '🐱'];

const memoryGrid = document.getElementById('memory-grid');
const pairsLeftDisplay = document.getElementById('pairs-left');
const birthdayPopup = document.getElementById('birthday-popup');
const openGiftBtn = document.getElementById('open-gift-btn');
const gamePage = document.getElementById('game-page');
const galleryPage = document.getElementById('gallery-page');
const confettiContainer = document.getElementById('confetti-container');

let flippedCards = [];
let matchedPairs = 0;
const totalPairs = 6;
let lockBoard = false;
let continuousConfettiInterval = null;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function initGame() {
    memoryGrid.innerHTML = '';
    matchedPairs = 0;
    pairsLeftDisplay.textContent = totalPairs - matchedPairs;
    
    // 5 pasang pertama ikon acak, dan 2 kartu kado (🎁) di urutan paling akhir
    let shuffledOther = shuffle([...otherIcons]);
    let cardIcons = [...shuffledOther, '🎁', '🎁'];

    cardIcons.forEach((icon) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.icon = icon;

        card.innerHTML = `
            <div class="card-face card-front">✨</div>
            <div class="card-face card-back">${icon}</div>
        `;

        card.addEventListener('click', flipCard);
        memoryGrid.appendChild(card);
    });

    // Mulai confetti yang jatuh terus menerus dari atas tanpa henti di halaman pertama
    startContinuousConfetti();
}

function flipCard() {
    if (lockBoard) return;
    if (this === flippedCards[0]) return;
    if (this.classList.contains('matched') || this.classList.contains('flipped')) return;

    this.classList.add('flipped');
    flippedCards.push(this);

    // Munculkan ledakan confetti mini di area sekitar box yang diklik
    createClickConfetti(this);

    if (flippedCards.length === 2) {
        checkForMatch();
    }
}

function checkForMatch() {
    const isMatch = flippedCards[0].dataset.icon === flippedCards[1].dataset.icon;
    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    const matchedIcon = flippedCards[0].dataset.icon;
    flippedCards.forEach(card => card.classList.add('matched'));
    matchedPairs++;
    pairsLeftDisplay.textContent = totalPairs - matchedPairs;
    resetBoard();

    // PERUBAHAN UTAMA: 
    // Jika pasangan yang baru saja ditemukan adalah ikon kado (🎁), pop-up langsung muncul seketika!
    if (matchedIcon === '🎁') {
        setTimeout(() => {
            birthdayPopup.classList.add('show');
            triggerSuperMegaBurst(); 
        }, 500);
    } 
    // Atau jika seluruh pasangan tetap habis dimainkan
    else if (matchedPairs === totalPairs) {
        setTimeout(() => {
            birthdayPopup.classList.add('show');
            triggerSuperMegaBurst(); 
        }, 500);
    }
}

function unflipCards() {
    lockBoard = true;
    setTimeout(() => {
        flippedCards.forEach(card => card.classList.remove('flipped'));
        resetBoard();
    }, 900);
}

function resetBoard() {
    [flippedCards, lockBoard] = [[], false];
}

// 1. Confetti Berjatuhan Terus Menerus Tanpa Henti dari Atas
function startContinuousConfetti() {
    if (continuousConfettiInterval) clearInterval(continuousConfettiInterval);
    
    continuousConfettiInterval = setInterval(() => {
        createSingleConfettiDrop();
    }, 150);
}

function createSingleConfettiDrop() {
    const neonColors = ['#ff477e', '#00d2ff', '#39ff14', '#ffeb3b', '#00f2fe', '#ff758c', '#ffffff'];
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.backgroundColor = neonColors[Math.floor(Math.random() * neonColors.length)];
    
    const duration = Math.random() * 2 + 1.5;
    confetti.style.animationDuration = duration + 's';
    
    const size = Math.random() * 8 + 5;
    confetti.style.width = size + 'px';
    confetti.style.height = (size * (Math.random() * 0.6 + 0.7)) + 'px';
    
    if (Math.random() > 0.5) {
        confetti.style.borderRadius = '50%';
    }

    confettiContainer.appendChild(confetti);

    setTimeout(() => {
        confetti.remove();
    }, duration * 1000);
}

// 2. Efek ledakan kecil confetti saat box diklik
function createClickConfetti(cardElement) {
    const rect = cardElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const neonColors = ['#ff477e', '#00d2ff', '#39ff14', '#ffeb3b', '#ffffff'];

    for (let i = 0; i < 15; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti');
        piece.style.left = centerX + 'px';
        piece.style.top = centerY + 'px';
        piece.style.backgroundColor = neonColors[Math.floor(Math.random() * neonColors.length)];
        
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 80 + 20;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 30;

        piece.style.animation = 'none';
        piece.style.transition = 'all 0.6s ease-out';
        
        confettiContainer.appendChild(piece);

        requestAnimationFrame(() => {
            piece.style.transform = `translate(${vx}px, ${vy}px) rotate(${Math.random() * 360}deg)`;
            piece.style.opacity = '0';
        });

        setTimeout(() => piece.remove(), 600);
    }
}

// 3. Ledakan super ramai saat menang
function triggerSuperMegaBurst() {
    for (let i = 0; i < 80; i++) {
        createSingleConfettiDrop();
    }
}

// Tombol Pindah Halaman
openGiftBtn.addEventListener('click', () => {
    triggerSuperMegaBurst();
    
    setTimeout(() => {
        birthdayPopup.classList.remove('show');
        gamePage.classList.remove('active');
        galleryPage.classList.add('active');
        triggerSuperMegaBurst();
    }, 400);
});

// Inisialisasi game di awal
initGame();