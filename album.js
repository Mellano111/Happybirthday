document.addEventListener('DOMContentLoaded', () => {
    const sliderContainer = document.getElementById('swipe-slider');
    const slides = document.querySelectorAll('.slide');
    let currentIndex = 0;

    let startX = 0;
    let endX = 0;
    let isSwiping = false;

    // --- 🎵 โค้ดสำหรับควบคุมเพลงและบันทึกตำแหน่ง (Music Control) 🎵 ---
    const backgroundMusic = document.getElementById('background-music');
    let timeUpdateInterval = null;

    if (backgroundMusic) {
        // 1. ตั้งระดับเสียงให้เบาลง (30%)
        backgroundMusic.volume = 0.3; 
        
        // 2. ดึงตำแหน่งเพลงที่บันทึกไว้
        const savedTime = sessionStorage.getItem('musicTime');
        if (savedTime) {
            backgroundMusic.currentTime = parseFloat(savedTime);
        }

        // *** การแก้ไขที่สำคัญ: เพิ่ม setTimeout เพื่อให้การเล่นต่อเนื่องสมูทขึ้น ***
        setTimeout(() => {
            backgroundMusic.play().catch(e => {
                 // ถ้าถูกบล็อก, เพลงจะเริ่มเล่นอัตโนมัติเมื่อมีการปัดนิ้วครั้งแรก
                 console.log("Autoplay blocked, waiting for interaction.");
            });
        }, 50); // หน่วงเวลา 50 มิลลิวินาที ให้เบราว์เซอร์มีเวลาเตรียมตัว

        // เริ่มบันทึกตำแหน่งเพลงทันที
        timeUpdateInterval = setInterval(() => {
            sessionStorage.setItem('musicTime', backgroundMusic.currentTime.toString());
        }, 1000); 
    }

    function stopTimeUpdate() {
        if (timeUpdateInterval) {
            clearInterval(timeUpdateInterval);
            timeUpdateInterval = null;
        }
    }

    // *** เชื่อมต่อเพลงเมื่อกดปุ่ม "กลับไปหน้าแรก" ***
    const backButton = document.querySelector('.back-button');
    if (backButton) {
        backButton.addEventListener('click', stopTimeUpdate);
    }
    // -------------------------------------------------------------

    // --- Functions to control slide transitions (เหมือนเดิม) ---
    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.remove('active', 'prev', 'next', 'prev-prev', 'next-next');
            if (i === index) { slide.classList.add('active'); } 
            else if (i === (index + 1) % slides.length) { slide.classList.add('next'); } 
            else if (i === (index - 1 + slides.length) % slides.length) { slide.classList.add('prev'); } 
            else if (i === (index + 2) % slides.length) { slide.classList.add('next-next'); } 
            else if (i === (index - 2 + slides.length) % slides.length) { slide.classList.add('prev-prev'); } 
        });
    }

    function goToNextSlide() {
        currentIndex = (currentIndex + 1) % slides.length;
        showSlide(currentIndex);
    }

    function goToPrevSlide() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(currentIndex);
    }

    // --- Touch and Mouse Event Handlers ---
    sliderContainer.addEventListener('mousedown', (e) => {
        isSwiping = true; startX = e.clientX; sliderContainer.style.cursor = 'grabbing';
    });
    sliderContainer.addEventListener('mouseup', (e) => {
        if (!isSwiping) return; isSwiping = false; endX = e.clientX; handleSwipe(); sliderContainer.style.cursor = 'grab';
    });
    sliderContainer.addEventListener('mouseleave', () => {
        if (isSwiping) { isSwiping = false; handleSwipe(); sliderContainer.style.cursor = 'grab'; }
    });
    sliderContainer.addEventListener('touchstart', (e) => {
        isSwiping = true; startX = e.touches[0].clientX;
    });
    sliderContainer.addEventListener('touchend', (e) => {
        if (!isSwiping) return; isSwiping = false; endX = e.changedTouches[0].clientX; handleSwipe();
    });

    function handleSwipe() {
        // สั่งเล่นเพลงทันทีที่มีการปัดนิ้วครั้งแรก หากเพลงยังไม่เล่น
        if (backgroundMusic && backgroundMusic.paused) {
            backgroundMusic.play().catch(e => {});
        }

        if (Math.abs(startX - endX) > 70) { 
            if (startX > endX) { goToNextSlide(); } else { goToPrevSlide(); }
        }
        startX = 0; endX = 0;
    }

    // Initial load
    showSlide(currentIndex);
});