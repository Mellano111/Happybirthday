document.addEventListener('DOMContentLoaded', () => {
    const mainContainer = document.getElementById('mainContainer');
    const cakeContainer = document.getElementById('cakeContainer');
    const instructionText = document.getElementById('instructionText');
    const envelopeContainer = document.getElementById('envelopeContainer');
    const cardModal = document.getElementById('cardModal');
    const closeCardButton = document.getElementById('closeCard');
    const fallingHeartsContainer = document.getElementById('fallingHeartsContainer');
    
    const candles = Array.from(document.querySelectorAll('.flame'));
    let blowStep = 0;

    // --- 🎵 โค้ดสำหรับควบคุมเพลงและบันทึกตำแหน่ง (Music Control) 🎵 ---
    const backgroundMusic = document.getElementById('background-music');
    let timeUpdateInterval = null;
    
    if (backgroundMusic) {
        // 1. ตั้งระดับเสียงให้เบาลง (30%)
        backgroundMusic.volume = 0.3; 
        
        // 2. ดึงตำแหน่งเพลงที่บันทึกไว้ (ถ้ามี)
        const savedTime = sessionStorage.getItem('musicTime');
        if (savedTime) {
            backgroundMusic.currentTime = parseFloat(savedTime);
            // พยายามเล่นเพลงต่อทันที (อาจถูกบล็อก)
            backgroundMusic.play().catch(e => console.log("Autoplay blocked, but time is set."));
        }
    }
    
    function startMusic() {
        if (backgroundMusic) {
            backgroundMusic.play().catch(error => { /* Autoplay was prevented */ });
            
            // 3. เริ่มบันทึกตำแหน่งเพลงทุก 1 วินาที
            if (!timeUpdateInterval) {
                timeUpdateInterval = setInterval(() => {
                    sessionStorage.setItem('musicTime', backgroundMusic.currentTime.toString());
                }, 1000); 
            }
        }
    }
    
    function stopTimeUpdate() {
        if (timeUpdateInterval) {
            clearInterval(timeUpdateInterval);
            timeUpdateInterval = null;
        }
    }
    // -------------------------------------------------------------

    // ฟังก์ชันสำหรับสุ่ม Array
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // Logic การคลิกเพื่อเป่าเทียน
    cakeContainer.addEventListener('click', () => {
        if (blowStep === 0) {
            startMusic(); // 🎶 เริ่มเพลงและบันทึกเวลาเมื่อคลิกครั้งแรก
            
            instructionText.textContent = "ยังไม่หมดเยยยย";
            shuffleArray(candles);
            for(let i = 0; i < 3; i++) {
                if (candles[i]) { candles[i].classList.add('off'); }
            }
            blowStep++;
        } else if (blowStep === 1) {
            instructionText.textContent = "เค้ามีอะไรจะให้...";
            candles.forEach(flame => {
                if (!flame.classList.contains('off')) { flame.classList.add('off'); }
            });
            blowStep++;
        } else if (blowStep === 2) {
            instructionText.textContent = "";
            envelopeContainer.classList.add('show');
            blowStep++;
        }
    });

    // Logic การเปิดซองและการ์ด
    envelopeContainer.addEventListener('click', () => {
        envelopeContainer.classList.add('open');
        setTimeout(() => {
            cardModal.classList.add('show');
            startFallingHearts();
        }, 800);
        // ไม่ต้องซ่อน envelope ทันที เพราะอาจขัดกับ transition
    });
    
    // --- จัดการปุ่มใน Modal Card เพื่อเชื่อมต่อเพลง ---
    const albumLink = cardModal.querySelector('.album-button');
    if (albumLink) {
        // เมื่อกดไปหน้า album ให้หยุดบันทึกเวลา เพลงจะเริ่มเล่นจากที่บันทึกไว้ในหน้าถัดไป
        albumLink.addEventListener('click', stopTimeUpdate); 
    }

    function resetExperience() {
        cardModal.classList.remove('show');
        
        // เมื่อปิดการ์ด (จบอีเวนต์) ให้หยุดเพลงและลบตำแหน่งที่บันทึก
        stopTimeUpdate();
        sessionStorage.removeItem('musicTime'); 
        if (backgroundMusic) {
            backgroundMusic.pause();
            backgroundMusic.currentTime = 0;
        }
        
        setTimeout(() => {
            candles.forEach(flame => { flame.classList.remove('off'); });
            fallingHeartsContainer.innerHTML = ''; 
            envelopeContainer.classList.remove('show', 'open');
            envelopeContainer.style.opacity = '';
            envelopeContainer.style.pointerEvents = '';
            
            blowStep = 0;
            instructionText.textContent = "เป่าสิเธอ!";
        }, 500);
    }

    closeCardButton.addEventListener('click', resetExperience);

    // ฟังก์ชันสร้างหัวใจ
    function startFallingHearts() {
        const heartCount = 30;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.classList.add('falling-heart');
            heart.style.left = `${Math.random() * 100}vw`;
            heart.style.animationDuration = `${Math.random() * 3 + 4}s`;
            heart.style.animationDelay = `${Math.random() * 3}s`;
            heart.style.transform = `scale(${Math.random() * 0.5 + 0.5})`;
            const colors = ['#ff69b4', '#e04b9b', '#ffc0cb', '#ffffff'];
            heart.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            fallingHeartsContainer.appendChild(heart);
        }
    }
});