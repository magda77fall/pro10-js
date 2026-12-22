const slideSelector = ".formula-slider__slide";
const controlSelector = "#formula-arrow_left, #formula-arrow_right";
const swipeThreshold = 40;

const initializeFormulaSlider = () => {
  const wrapper = document.querySelector(".formula-slider-wrap");
  const slider = wrapper?.querySelector(".formula-slider");
  if (!wrapper || !slider) return;

  const slides = Array.from(slider.querySelectorAll(slideSelector));
  if (slides.length === 0) return;

  const controls = Array.from(wrapper.querySelectorAll(controlSelector));
  const mobileQuery = window.matchMedia("(max-width: 1024px)");
  const animations = new WeakMap();
  let activeIndex = 1;
  let isVertical = false;
  let pointerStartY = null;

  slider.id = "formula-slider";
  slider.setAttribute("role", "region");
  slider.setAttribute("aria-label", "Формула успешности");
  slider.setAttribute("aria-roledescription", "карусель");

  slides.forEach((slide, index) => {
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-label", `${index + 1} из ${slides.length}`);
  });

  const updateSlides = (animate = false) => {
    if (!isVertical) return;

    const previousPositions = animate
      ? new Map(slides.map((slide) => [slide, slide.getBoundingClientRect()]))
      : null;

    const orderedSlides = slides
      .map((slide, index) => {
        const offset = (index - activeIndex + slides.length) % slides.length;
        return {
          slide,
          isActive: offset === 0,
          visualPosition: offset === slides.length - 1 ? 0 : offset + 1,
        };
      })
      .sort((first, second) => first.visualPosition - second.visualPosition);

    orderedSlides.forEach(({ slide, isActive }) => {
      slider.appendChild(slide);
      slide.classList.toggle("formula-slider__slide-active", isActive);
      slide.setAttribute("aria-hidden", "false");
      slide.querySelector(".formula-item__icon").tabIndex = isActive ? 0 : -1;
    });

    if (!animate || !previousPositions) return;

    const rowHeight = Math.max(...slides.map((slide) => slide.getBoundingClientRect().height));
    slides.forEach((slide) => {
      const previousPosition = previousPositions.get(slide);
      const nextPosition = slide.getBoundingClientRect();
      const offsetY = previousPosition.top - nextPosition.top;
      const previousAnimation = animations.get(slide);

      previousAnimation?.cancel();
      if (Math.abs(offsetY) < 1) return;

      if (Math.abs(offsetY) > rowHeight * 1.5) {
        const opacity = getComputedStyle(slide).opacity;
        animations.set(slide, slide.animate(
          [{ opacity: 0 }, { opacity }],
          { duration: 180, delay: 420, easing: "ease-out", fill: "backwards" }
        ));
        return;
      }

      animations.set(slide, slide.animate(
        [{ transform: `translateY(${offsetY}px)` }, { transform: "translateY(0)" }],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      ));
    });
  };

  const changeSlide = (direction) => {
    if (!isVertical) return;
    activeIndex = (activeIndex + direction + slides.length) % slides.length;
    updateSlides(true);
  };

  const getControl = (target) => {
    if (!(target instanceof Element)) return null;
    const control = target.closest(controlSelector);
    return control && wrapper.contains(control) ? control : null;
  };

  const setVerticalMode = () => {
    isVertical = mobileQuery.matches;
    wrapper.classList.toggle("formula-slider-vertical", isVertical);

    controls.forEach((control, index) => {
      if (isVertical) {
        control.setAttribute("role", "button");
        control.setAttribute("tabindex", "0");
        control.setAttribute("aria-controls", "formula-slider");
        control.setAttribute("aria-label", index === 0 ? "Предыдущий слайд" : "Следующий слайд");
        return;
      }

      control.removeAttribute("role");
      control.removeAttribute("tabindex");
      control.removeAttribute("aria-controls");
      control.removeAttribute("aria-label");
    });

    if (isVertical) {
      updateSlides();
      return;
    }

    slides.forEach((slide) => {
      slide.classList.remove("formula-slider__slide-active");
      slide.removeAttribute("aria-hidden");
      slide.querySelector(".formula-item__icon").removeAttribute("tabindex");
      animations.get(slide)?.cancel();
      animations.delete(slide);
      slider.appendChild(slide);
    });
  };

  wrapper.addEventListener("click", (event) => {
    const control = getControl(event.target);
    if (!control || !isVertical) return;
    changeSlide(control.id === "formula-arrow_left" ? -1 : 1);
  });

  wrapper.addEventListener("keydown", (event) => {
    const control = getControl(event.target);
    if (!control || !isVertical || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    changeSlide(control.id === "formula-arrow_left" ? -1 : 1);
  });

  slider.addEventListener("keydown", (event) => {
    if (!isVertical || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    changeSlide(event.key === "ArrowUp" ? -1 : 1);
  });

  slider.addEventListener("pointerdown", (event) => {
    if (!isVertical) return;
    pointerStartY = event.clientY;
    slider.setPointerCapture(event.pointerId);
  });

  slider.addEventListener("pointerup", (event) => {
    if (pointerStartY === null) return;
    const distance = event.clientY - pointerStartY;
    pointerStartY = null;
    if (Math.abs(distance) >= swipeThreshold) changeSlide(distance > 0 ? -1 : 1);
  });

  slider.addEventListener("pointercancel", () => {
    pointerStartY = null;
  });

  mobileQuery.addEventListener("change", setVerticalMode);
  setVerticalMode();
};

export default initializeFormulaSlider;
