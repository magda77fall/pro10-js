const initializeReviewsSlider = () => {
  const section = document.querySelector("#reviews");
  if (!section) return;

  const slider = section.querySelector(".reviews-slider");
  const slides = Array.from(slider?.querySelectorAll(".reviews-slider__slide") ?? []);
  const previousArrow = section.querySelector("#reviews-arrow_left");
  const nextArrow = section.querySelector("#reviews-arrow_right");
  const dots = Array.from(section.querySelectorAll(".dot-reviews"));

  if (!slider || slides.length === 0 || !previousArrow || !nextArrow) return;

  let activeIndex = 0;
  let pointerStart = null;

  slider.id = "reviews-slider";
  slider.setAttribute("role", "region");
  slider.setAttribute("aria-label", "Отзывы клиентов");
  slider.setAttribute("tabindex", "0");

  const updateSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.style.setProperty("--review-slide-offset", String(slideIndex - activeIndex));
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeIndex;
      dot.classList.toggle("dot_active", isActive);
      dot.setAttribute("aria-current", String(isActive));
    });
  };

  [previousArrow, nextArrow].forEach((arrow, index) => {
    arrow.setAttribute("role", "button");
    arrow.setAttribute("tabindex", "0");
    arrow.setAttribute("aria-controls", "reviews-slider");
    arrow.setAttribute(
      "aria-label",
      index === 0 ? "Предыдущий отзыв" : "Следующий отзыв",
    );
  });

  dots.forEach((dot, index) => {
    dot.setAttribute("role", "button");
    dot.setAttribute("tabindex", "0");
    dot.setAttribute("aria-controls", "reviews-slider");
    dot.setAttribute("aria-label", `Показать отзыв ${index + 1}`);
  });

  const getControl = (target) => {
    if (!(target instanceof Element)) return null;
    return target.closest("#reviews-arrow_left, #reviews-arrow_right, .dot-reviews");
  };

  section.addEventListener("click", (event) => {
    const control = getControl(event.target);
    if (!control) return;

    if (control === previousArrow) updateSlide(activeIndex - 1);
    else if (control === nextArrow) updateSlide(activeIndex + 1);
    else {
      const dotIndex = dots.indexOf(control);
      if (dotIndex !== -1) updateSlide(dotIndex);
    }
  });

  section.addEventListener("keydown", (event) => {
    const control = getControl(event.target);
    if (control && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      control.click();
      return;
    }

    if (
      slider.contains(event.target) &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      event.preventDefault();
      updateSlide(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  slider.addEventListener("pointerdown", (event) => {
    if (event.isPrimary === false) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });

  slider.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    updateSlide(activeIndex + (deltaX < 0 ? 1 : -1));
  });

  slider.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  updateSlide(0);
};

export default initializeReviewsSlider;
