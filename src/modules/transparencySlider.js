const arrowSelector = "#transparency-arrow_left, #transparency-arrow_right";
const swipeThreshold = 40;

const initializeTransparencySlider = () => {
  const section = document.querySelector("#transparency");
  if (!section) return;

  const wrapper = section.querySelector(".transparency-slider-wrap");
  const slider = section.querySelector(".transparency-slider");
  const slides = Array.from(slider?.querySelectorAll(".transparency-item") ?? []);
  const previousArrow = section.querySelector("#transparency-arrow_left");
  const nextArrow = section.querySelector("#transparency-arrow_right");
  const mobileQuery = window.matchMedia("(max-width: 1090px)");

  if (!wrapper || !slider || slides.length === 0 || !previousArrow || !nextArrow) return;

  let activeIndex = 0;
  let pointerStart = null;

  const updateSlider = (index = activeIndex) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));
    const isSliderActive = mobileQuery.matches;
    slider.style.transform = isSliderActive ? `translateX(-${activeIndex * 100}%)` : "";

    slides.forEach((slide, slideIndex) => {
      slide.setAttribute(
        "aria-hidden",
        String(isSliderActive && slideIndex !== activeIndex),
      );
    });

    [previousArrow, nextArrow].forEach((arrow, arrowIndex) => {
      const isAtEdge = arrowIndex === 0
        ? activeIndex === 0
        : activeIndex === slides.length - 1;
      const isHidden = !isSliderActive;
      arrow.classList.toggle("docs-arrow-hidden", isHidden);
      arrow.setAttribute("aria-hidden", String(isHidden));
      arrow.setAttribute("aria-disabled", String(isAtEdge));
      arrow.setAttribute("tabindex", isHidden ? "-1" : "0");
    });
  };

  [previousArrow, nextArrow].forEach((arrow, index) => {
    arrow.setAttribute("role", "button");
    arrow.setAttribute(
      "aria-label",
      index === 0 ? "Предыдущий документ" : "Следующий документ",
    );
  });
  slider.setAttribute("role", "region");
  slider.setAttribute("aria-label", "Документы компании");
  slider.setAttribute("tabindex", "0");

  section.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest(arrowSelector);
    if (!arrow || !mobileQuery.matches) return;
    updateSlider(activeIndex + (arrow === previousArrow ? -1 : 1));
  });

  section.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest(arrowSelector);

    if (arrow && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      arrow.click();
      return;
    }

    if (
      slider.contains(event.target) &&
      mobileQuery.matches &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      event.preventDefault();
      updateSlider(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  slider.addEventListener("pointerdown", (event) => {
    if (!mobileQuery.matches || event.isPrimary === false) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });

  slider.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(deltaX) < swipeThreshold || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    updateSlider(activeIndex + (deltaX < 0 ? 1 : -1));
  });

  slider.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  mobileQuery.addEventListener("change", () => {
    pointerStart = null;
    updateSlider(0);
  });
  updateSlider(0);
};

export default initializeTransparencySlider;
