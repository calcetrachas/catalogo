const track = document.getElementById("carouselTrack");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const indicators = document.querySelectorAll(".indicator");
const slides = document.querySelectorAll(".carousel-slide");

let currentSlide = 0;
const totalSlides = 8;
let isAnimating = false;

// Touch/drag variables
let touchStartX = 0;
let touchCurrentX = 0;
let isDragging = false;
let startTime = 0;
let currentTranslate = 0;
let previousTranslate = 0;

function updateCarousel(transition = true) {
  if (transition) {
    track.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  } else {
    track.style.transition = 'none';
  }

  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  // Update indicators
  indicators.forEach((indicator, index) => {
    indicator.classList.toggle("active", index === currentSlide);
  });

  // Add scale/fade animation to slides
  slides.forEach((slide, index) => {
    const card = slide.querySelector('.product-card');
    if (index === currentSlide) {
      card.style.transform = 'scale(1)';
      card.style.opacity = '1';
    } else {
      card.style.transform = 'scale(0.9)';
      card.style.opacity = '0.5';
    }
  });
}

function nextSlide() {
  if (isAnimating) return;
  isAnimating = true;
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
  setTimeout(() => isAnimating = false, 600);
}

function prevSlide() {
  if (isAnimating) return;
  isAnimating = true;
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateCarousel();
  setTimeout(() => isAnimating = false, 600);
}

function goToSlide(index) {
  if (isAnimating || index === currentSlide) return;
  isAnimating = true;
  currentSlide = index;
  updateCarousel();
  setTimeout(() => isAnimating = false, 600);
}

// Enhanced touch handlers with drag-along
function touchStart(e) {
  touchStartX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
  touchCurrentX = touchStartX;
  isDragging = true;
  startTime = Date.now();

  track.style.transition = 'none';
  previousTranslate = -currentSlide * track.offsetWidth;
}

function touchMove(e) {
  if (!isDragging) return;

  touchCurrentX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
  const diff = touchCurrentX - touchStartX;
  currentTranslate = previousTranslate + diff;

  // Apply drag effect with resistance at edges
  const maxTranslate = 0;
  const minTranslate = -(totalSlides - 1) * track.offsetWidth;

  if (currentTranslate > maxTranslate) {
    currentTranslate = maxTranslate + (currentTranslate - maxTranslate) * 0.3;
  } else if (currentTranslate < minTranslate) {
    currentTranslate = minTranslate + (currentTranslate - minTranslate) * 0.3;
  }

  track.style.transform = `translateX(${currentTranslate}px)`;
}

function touchEnd(e) {
  if (!isDragging) return;
  isDragging = false;

  const touchEndX = e.type.includes('mouse') ? e.pageX : e.changedTouches[0].clientX;
  const diff = touchEndX - touchStartX;
  const timeTaken = Date.now() - startTime;
  const velocity = Math.abs(diff) / timeTaken;

  // Determine if it's a swipe based on distance or velocity
  const threshold = track.offsetWidth * 0.2; // 20% of width
  const isSwipe = Math.abs(diff) > threshold || velocity > 0.5;

  if (isSwipe) {
    if (diff > 0 && currentSlide > 0) {
      prevSlide();
    } else if (diff < 0 && currentSlide < totalSlides - 1) {
      nextSlide();
    } else {
      updateCarousel();
    }
  } else {
    updateCarousel();
  }
}

// Event listeners
prevBtn.addEventListener("click", prevSlide);
nextBtn.addEventListener("click", nextSlide);

indicators.forEach((indicator) => {
  indicator.addEventListener("click", () => {
    goToSlide(parseInt(indicator.getAttribute("data-slide")));
  });
});

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") prevSlide();
  if (e.key === "ArrowRight") nextSlide();
});

// Touch events
track.addEventListener("touchstart", touchStart, { passive: true });
track.addEventListener("touchmove", touchMove, { passive: true });
track.addEventListener("touchend", touchEnd, { passive: true });

// Mouse events for desktop testing
track.addEventListener("mousedown", touchStart);
track.addEventListener("mousemove", touchMove);
track.addEventListener("mouseup", touchEnd);
track.addEventListener("mouseleave", () => {
  if (isDragging) touchEnd({ pageX: touchCurrentX });
});

// Initialize
updateCarousel();
