const arrowSelector = [
  "#portfolio-arrow_left",
  "#portfolio-arrow_right",
  "#portfolio-arrow-mobile_left",
  "#portfolio-arrow-mobile_right",
].join(", ");
const endTolerance = 32;
const slidePositionTolerance = 2;

const initializePortfolioSlider = () => {
  const section = document.querySelector("#portfolio");
  if (!section) return;

  const desktopSlider = section.querySelector(".portfolio-slider");
  const mobileSlider = section.querySelector(".portfolio-slider-mobile");
  const mobileQuery = window.matchMedia("(max-width: 575px)");
  const arrows = Array.from(section.querySelectorAll(arrowSelector));
  if (!desktopSlider || !mobileSlider) return;

  const desktopArrows = [
    section.querySelector("#portfolio-arrow_left"),
    section.querySelector("#portfolio-arrow_right"),
  ];
  const mobileArrows = [
    section.querySelector("#portfolio-arrow-mobile_left"),
    section.querySelector("#portfolio-arrow-mobile_right"),
  ];

  arrows.forEach((arrow) => {
    arrow.setAttribute("role", "button");
    arrow.setAttribute(
      "aria-label",
      arrow.id.endsWith("_left") ? "Предыдущий слайд портфолио" : "Следующий слайд портфолио",
    );
  });

  [desktopSlider, mobileSlider].forEach((slider) => {
    slider.setAttribute("tabindex", "0");
    slider.setAttribute("role", "region");
    slider.setAttribute("aria-label", "Портфолио");
  });

  const getActiveSlider = () => {
    const isMobile = mobileQuery.matches;
    return {
      slider: isMobile ? mobileSlider : desktopSlider,
      arrows: isMobile ? mobileArrows : desktopArrows,
      inactiveArrows: isMobile ? desktopArrows : mobileArrows,
    };
  };

  const updateArrow = (arrow, isHidden) => {
    if (!arrow) return;
    arrow.classList.toggle("portfolio-arrow-hidden", isHidden);
    arrow.setAttribute("aria-hidden", String(isHidden));
    arrow.setAttribute("aria-disabled", String(isHidden));
    arrow.setAttribute("tabindex", isHidden ? "-1" : "0");
  };

  const updateControls = () => {
    const { slider, arrows: activeArrows, inactiveArrows } = getActiveSlider();
    const maxScroll = Math.max(0, slider.scrollWidth - slider.clientWidth);
    const scrollPosition = slider.scrollLeft;
    const isAtStart = scrollPosition <= slidePositionTolerance;
    const isAtEnd = maxScroll - scrollPosition <= endTolerance;

    updateArrow(activeArrows[0], isAtStart);
    updateArrow(activeArrows[1], isAtEnd);
    inactiveArrows.forEach((arrow) => updateArrow(arrow, false));

  };

  const move = (direction) => {
    const { slider } = getActiveSlider();
    const slides = Array.from(slider.children);
    const maxScroll = Math.max(0, slider.scrollWidth - slider.clientWidth);
    const positions = [...new Set([
      ...slides.map((slide) => slide.offsetLeft),
      maxScroll,
    ])]
      .filter((position) => position >= 0 && position <= maxScroll)
      .sort((first, second) => first - second);

    if (
      positions.length > 1 &&
      maxScroll - positions[positions.length - 2] <= endTolerance
    ) {
      positions.splice(-2, 1);
    }

    const currentPosition = slider.scrollLeft;
    const target = direction > 0
      ? positions.find((position) => position > currentPosition + slidePositionTolerance)
      : positions.filter((position) => position < currentPosition - slidePositionTolerance).pop();
    if (target === undefined) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    slider.scrollTo({ left: target, behavior });
  };

  const getArrow = (target) => {
    if (!(target instanceof Element)) return null;
    const arrow = target.closest(arrowSelector);
    return arrow && arrows.includes(arrow) ? arrow : null;
  };

  section.addEventListener("click", (event) => {
    const arrow = getArrow(event.target);
    if (!arrow || arrow.classList.contains("portfolio-arrow-hidden")) return;
    const direction = arrow.id.endsWith("_left") ? -1 : 1;
    move(direction);
  });

  section.addEventListener("keydown", (event) => {
    const arrow = getArrow(event.target);
    if (!arrow || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    arrow.click();
  });

  [desktopSlider, mobileSlider].forEach((slider) => {
    slider.addEventListener("scroll", updateControls, { passive: true });
  });

  const resetSliders = () => {
    desktopSlider.scrollTo({ left: 0, behavior: "auto" });
    mobileSlider.scrollTo({ left: 0, behavior: "auto" });
    updateControls();
  };

  mobileQuery.addEventListener("change", resetSliders);
  window.addEventListener("resize", () => window.setTimeout(resetSliders, 0));
  updateControls();
};

export default initializePortfolioSlider;
