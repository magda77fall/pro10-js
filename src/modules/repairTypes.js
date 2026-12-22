const typeButtonSelector = ".repair-types-nav__item";
const controlSelector = "#repair-types-arrow_left, #repair-types-arrow_right, #nav-arrow-repair-left_base, #nav-arrow-repair-right_base";
const swipeThreshold = 40;
const slideDuration = 420;

const initializeRepairTypes = () => {
  const section = document.querySelector("#repair-types");
  if (!section) return;

  const nav = section.querySelector(".repair-types-nav");
  const navList = section.querySelector(".nav-list-repair");
  const gallery = section.querySelector(".repair-types-slider");
  const buttons = Array.from(section.querySelectorAll(typeButtonSelector));
  const groups = Array.from(gallery?.children ?? []);
  const previousSlideButton = section.querySelector("#repair-types-arrow_left");
  const nextSlideButton = section.querySelector("#repair-types-arrow_right");
  const previousTypeButton = section.querySelector("#nav-arrow-repair-left_base");
  const nextTypeButton = section.querySelector("#nav-arrow-repair-right_base");
  const counter = section.querySelector("#repair-counter .slider-counter-content");
  const currentCounter = counter?.querySelector(".slider-counter-content__current");
  const totalCounter = counter?.querySelector(".slider-counter-content__total");

  if (!nav || !navList || !gallery || buttons.length === 0 || groups.length === 0) return;

  const slidesByGroup = groups.map((group) =>
    Array.from(group.querySelectorAll(".repair-types-slider__slide")),
  );
  const mobileQuery = window.matchMedia("(max-width: 1024px)");
  const buttonAnimations = new WeakMap();
  const groupAnimations = new WeakMap();
  const slideControls = new Map([
    [previousSlideButton, -1],
    [nextSlideButton, 1],
  ]);
  const typeControls = new Map([
    [previousTypeButton, -1],
    [nextTypeButton, 1],
  ]);
  const controls = new Map([...slideControls, ...typeControls]);
  let activeType = 0;
  let activeSlide = 0;

  gallery.id = "repair-types-gallery";
  gallery.setAttribute("role", "region");
  gallery.setAttribute("aria-label", "Примеры видов ремонта");
  counter?.setAttribute("role", "status");
  counter?.setAttribute("aria-live", "polite");
  counter?.setAttribute("aria-atomic", "true");

  buttons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  groups.forEach((group, groupIndex) => {
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", `Вид ремонта ${groupIndex + 1}`);
    group.setAttribute("aria-hidden", "true");
    slidesByGroup[groupIndex].forEach((slide) => {
      slide.setAttribute("aria-hidden", "true");
    });
  });

  controls.forEach((direction, control) => {
    if (!control) return;
    control.setAttribute("role", "button");
    control.setAttribute("tabindex", "0");
    control.setAttribute("aria-controls", "repair-types-gallery");
    control.setAttribute(
      "aria-label",
      typeControls.has(control)
        ? direction < 0 ? "Предыдущий вид ремонта" : "Следующий вид ремонта"
        : direction < 0 ? "Предыдущее фото ремонта" : "Следующее фото ремонта",
    );
  });

  const updateNavigationPosition = (animate = false) => {
    const previousPositions = animate
      ? new Map(buttons.map((button) => [button, button.getBoundingClientRect()]))
      : null;
    const orderedButtons = mobileQuery.matches
      ? buttons.map((_, index) => buttons[(activeType + index) % buttons.length])
      : buttons;

    orderedButtons.forEach((button) => navList.appendChild(button));
    if (!previousPositions) return;

    buttons.forEach((button) => {
      const previousPosition = previousPositions.get(button);
      const nextPosition = button.getBoundingClientRect();
      const offsetX = previousPosition.left - nextPosition.left;
      buttonAnimations.get(button)?.cancel();
      if (Math.abs(offsetX) < 1) return;

      buttonAnimations.set(button, button.animate(
        [{ transform: `translateX(${offsetX}px)` }, { transform: "translateX(0)" }],
        { duration: slideDuration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      ));
    });
  };

  const showSlide = (index) => {
    const slides = slidesByGroup[activeType];
    if (slides.length === 0) return;

    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("repair-types-slider__slide-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    if (currentCounter) currentCounter.textContent = String(activeSlide + 1);
    if (totalCounter) totalCounter.textContent = String(slides.length);
    counter?.setAttribute("aria-label", `Слайд ${activeSlide + 1} из ${slides.length}`);
  };

  const clearGroupAnimation = (group) => {
    groupAnimations.get(group)?.cancel();
    groupAnimations.delete(group);
    group.classList.remove("repair-types-slider__type-exiting");
    group.style.removeProperty("opacity");
    group.style.removeProperty("transform");
  };

  const showType = (index, direction = 1, animate = false) => {
    const previousGroup = groups[activeType];
    activeType = (index + groups.length) % groups.length;
    activeSlide = 0;

    buttons.forEach((button, buttonIndex) => {
      const isActive = buttonIndex === activeType;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    groups.forEach((group, groupIndex) => {
      clearGroupAnimation(group);
      const isActive = groupIndex === activeType;
      group.classList.toggle("repair-types-slider__type-active", isActive);
      group.setAttribute("aria-hidden", String(!isActive));
    });

    const nextGroup = groups[activeType];
    if (animate && previousGroup !== nextGroup) {
      previousGroup.classList.add("repair-types-slider__type-exiting");
      previousGroup.setAttribute("aria-hidden", "true");

      const exitAnimation = previousGroup.animate(
        [
          { opacity: 1, transform: "translateX(0)" },
          { opacity: 0, transform: `translateX(${direction * -36}px)` },
        ],
        { duration: slideDuration, easing: "ease-in", fill: "forwards" },
      );
      const enterAnimation = nextGroup.animate(
        [
          { opacity: 0, transform: `translateX(${direction * 36}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: slideDuration, easing: "ease-out" },
      );

      groupAnimations.set(previousGroup, exitAnimation);
      groupAnimations.set(nextGroup, enterAnimation);
      exitAnimation.onfinish = () => {
        previousGroup.classList.remove("repair-types-slider__type-exiting");
        previousGroup.style.removeProperty("opacity");
        previousGroup.style.removeProperty("transform");
      };
    }

    showSlide(0);
    updateNavigationPosition(animate);
  };

  const changeType = (direction) => showType(activeType + direction, direction, true);
  const changeSlide = (direction) => showSlide(activeSlide + direction);

  const getControl = (target) => {
    if (!(target instanceof Element)) return null;
    const control = target.closest(controlSelector);
    return control && controls.has(control) && section.contains(control) ? control : null;
  };

  section.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const typeButton = event.target.closest(typeButtonSelector);
    if (typeButton && buttons.includes(typeButton)) {
      const nextType = buttons.indexOf(typeButton);
      const distance = nextType - activeType;
      const direction = Math.abs(distance) <= groups.length / 2
        ? Math.sign(distance)
        : -Math.sign(distance);
      showType(nextType, direction || 1, true);
      return;
    }

    const control = getControl(event.target);
    if (!control) return;
    const direction = controls.get(control);
    if (slideControls.has(control)) changeSlide(direction);
    else changeType(direction);
  });

  section.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element)) return;

    const control = getControl(event.target);
    if (control && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      control.click();
      return;
    }

    const typeButton = event.target.closest(typeButtonSelector);
    if (typeButton && buttons.includes(typeButton) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      changeType(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }

    if (gallery.contains(event.target) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      changeSlide(event.key === "ArrowLeft" ? -1 : 1);
    }
  });

  const bindHorizontalSwipe = (container, isEnabled, onMove) => {
    let pointerStart = null;

    container.addEventListener("pointerdown", (event) => {
      if (!isEnabled() || event.isPrimary === false) return;
      pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });

    container.addEventListener("pointerup", (event) => {
      if (!pointerStart || pointerStart.id !== event.pointerId) return;
      const deltaX = event.clientX - pointerStart.x;
      const deltaY = event.clientY - pointerStart.y;
      pointerStart = null;

      if (Math.abs(deltaX) < swipeThreshold || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      onMove(deltaX < 0 ? 1 : -1);
    });

    container.addEventListener("pointercancel", () => {
      pointerStart = null;
    });
  };

  bindHorizontalSwipe(nav, () => mobileQuery.matches, changeType);
  bindHorizontalSwipe(gallery, () => mobileQuery.matches, changeSlide);
  mobileQuery.addEventListener("change", () => updateNavigationPosition());
  showType(0);
};

export default initializeRepairTypes;
