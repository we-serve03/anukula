const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const heroSection = document.querySelector(".hero");
const heroScene = document.getElementById("heroScene");
const whatList = document.getElementById("whatList");
const workScroll = document.querySelector(".our-work-scroll");
const ourWorkPrev = document.getElementById("ourWorkPrev");
const ourWorkNext = document.getElementById("ourWorkNext");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("show");
    });
  });
}

const heroImages = [
  "assets/3_img.jpeg",
  "assets/1st_img.jpeg",
  "assets/2_img.jpeg"
];

let heroStage = 0;
let wheelGestureAccum = 0;
let gestureDirection = 0;
let gestureConsumed = false;
let gestureResetTimer;
let touchStartY = 0;
let touchConsumed = false;
let touchTracking = false;
const STEP_THRESHOLD = 24;
const GESTURE_RESET_MS = 260;
const TOUCH_STEP_THRESHOLD = 32;

function renderHeroStage() {
  if (!heroSection || !heroScene) {
    return false;
  }

  heroSection.setAttribute("data-stage", String(heroStage));
  heroScene.style.setProperty("--img-base", `url("${heroImages[0]}")`);
  heroScene.style.setProperty("--img-mid", `url("${heroImages[1]}")`);
  heroScene.style.setProperty("--img-top", `url("${heroImages[2]}")`);
}

function isHeroInControlZone() {
  if (!heroSection) {
    return false;
  }

  const rect = heroSection.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

window.addEventListener(
  "wheel",
  (event) => {
    if (Math.abs(event.deltaY) < 4) {
      return;
    }

    const direction = Math.sign(event.deltaY);

    if (!isHeroInControlZone()) {
      return;
    }

    const isAtFirstImage = heroStage === 0;
    const isAtLastImage = heroStage === heroImages.length - 1;
    const shouldTrapInHero = (direction > 0 && !isAtLastImage) || (direction < 0 && !isAtFirstImage);

    if (direction !== gestureDirection) {
      gestureDirection = direction;
      wheelGestureAccum = 0;
      gestureConsumed = false;
    }

    wheelGestureAccum += event.deltaY;

    if (gestureResetTimer) {
      window.clearTimeout(gestureResetTimer);
    }
    gestureResetTimer = window.setTimeout(() => {
      wheelGestureAccum = 0;
      gestureDirection = 0;
      gestureConsumed = false;
    }, GESTURE_RESET_MS);

    if (shouldTrapInHero) {
      event.preventDefault();
    }

    if (gestureConsumed || Math.abs(wheelGestureAccum) < STEP_THRESHOLD) {
      return;
    }

    const nextStage = Math.min(heroImages.length - 1, Math.max(0, heroStage + direction));

    if (nextStage !== heroStage) {
      heroStage = nextStage;
      renderHeroStage();
      gestureConsumed = true;
    }
  },
  { passive: false }
);

renderHeroStage();

window.addEventListener(
  "touchstart",
  (event) => {
    if (!heroSection || event.touches.length !== 1 || !isHeroInControlZone()) {
      touchTracking = false;
      return;
    }
    touchTracking = true;
    touchStartY = event.touches[0].clientY;
    touchConsumed = false;
  },
  { passive: true }
);

window.addEventListener(
  "touchmove",
  (event) => {
    if (!touchTracking || event.touches.length !== 1 || !isHeroInControlZone()) {
      return;
    }

    const currentY = event.touches[0].clientY;
    const deltaY = touchStartY - currentY;

    if (touchConsumed || Math.abs(deltaY) < TOUCH_STEP_THRESHOLD) {
      return;
    }

    const direction = Math.sign(deltaY);
    const isAtFirstImage = heroStage === 0;
    const isAtLastImage = heroStage === heroImages.length - 1;
    const shouldTrapInHero = (direction > 0 && !isAtLastImage) || (direction < 0 && !isAtFirstImage);

    if (!shouldTrapInHero) {
      touchTracking = false;
      return;
    }

    event.preventDefault();

    const nextStage = Math.min(heroImages.length - 1, Math.max(0, heroStage + direction));
    if (nextStage !== heroStage) {
      heroStage = nextStage;
      renderHeroStage();
    }

    touchConsumed = true;
    touchStartY = currentY;
  },
  { passive: false }
);

window.addEventListener(
  "touchend",
  () => {
    touchTracking = false;
    touchConsumed = false;
  },
  { passive: true }
);

if (whatList) {
  const items = Array.from(whatList.querySelectorAll(".what-item"));
  const triggers = Array.from(whatList.querySelectorAll(".what-item-trigger"));

  triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      items.forEach((item, i) => {
        const isActive = i === index && !item.classList.contains("is-open");
        item.classList.toggle("is-open", isActive);
        const itemTrigger = item.querySelector(".what-item-trigger");
        if (itemTrigger) {
          itemTrigger.setAttribute("aria-expanded", String(isActive));
        }
      });
    });
  });
}

if (workScroll) {
  const cards = Array.from(workScroll.querySelectorAll(".our-work-card"));
  if (cards.length > 1) {
    const TRANSITION_MS = 320;
    const AUTOPLAY_MS = 800;
    const totalSlides = cards.length;
    let currentIndex = 0;
    let autoTimer;
    let wrapTimer;

    function scrollToIndex(index, smooth = true) {
      workScroll.scrollTo({
        left: index * workScroll.clientWidth,
        behavior: smooth ? "smooth" : "auto"
      });
    }

    function nextSlide() {
      if (currentIndex < totalSlides - 1) {
        currentIndex += 1;
        scrollToIndex(currentIndex, true);
        return;
      }

      scrollToIndex(totalSlides - 1, true);
      if (wrapTimer) {
        window.clearTimeout(wrapTimer);
      }
      wrapTimer = window.setTimeout(() => {
        currentIndex = 0;
        scrollToIndex(currentIndex, false);
      }, TRANSITION_MS);
    }

    function prevSlide() {
      if (currentIndex > 0) {
        currentIndex -= 1;
        scrollToIndex(currentIndex, true);
        return;
      }

      currentIndex = totalSlides - 1;
      scrollToIndex(currentIndex, false);
    }

    function startAutoplay() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
      }
      autoTimer = window.setInterval(nextSlide, AUTOPLAY_MS);
    }
    window.addEventListener("resize", () => {
      scrollToIndex(currentIndex, false);
    });
    if (ourWorkPrev) {
      ourWorkPrev.addEventListener("click", () => {
        prevSlide();
      });
    }
    if (ourWorkNext) {
      ourWorkNext.addEventListener("click", () => {
        nextSlide();
      });
    }

    scrollToIndex(0, false);
    startAutoplay();
  }
}

const stackPanels = document.querySelectorAll(".stack-panel");
if (stackPanels.length) {
  const panelObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    },
    { threshold: 0.2 }
  );

  stackPanels.forEach((panel) => panelObserver.observe(panel));
}
