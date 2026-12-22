const frameSelector = ".portfolio-slider__slide-frame";
const popupArrowSelector = "#popup_portfolio_left, #popup_portfolio_right";

const initializePortfolioModal = () => {
  const section = document.querySelector("#portfolio");
  const popup = document.querySelector(".popup-portfolio");
  if (!section || !popup) return;

  const desktopSlider = section.querySelector(".portfolio-slider");
  const mobileSlider = section.querySelector(".portfolio-slider-mobile");
  const mobileQuery = window.matchMedia("(max-width: 575px)");
  const slider = popup.querySelector(".popup-portfolio-slider");
  const slides = Array.from(slider?.querySelectorAll(".popup-portfolio-slider__slide") ?? []);
  const texts = Array.from(popup.querySelectorAll(".popup-portfolio-text"));
  const previousArrow = popup.querySelector("#popup_portfolio_left");
  const nextArrow = popup.querySelector("#popup_portfolio_right");

  if (!desktopSlider || !mobileSlider || slides.length === 0 || !previousArrow || !nextArrow) return;

  const arrows = [previousArrow, nextArrow];
  let activeIndex = 0;

  const updateArrow = (arrow, hidden) => {
    arrow.classList.toggle("portfolio-arrow-hidden", hidden);
    arrow.setAttribute("aria-hidden", String(hidden));
    arrow.setAttribute("aria-disabled", String(hidden));
    arrow.setAttribute("tabindex", hidden ? "-1" : "0");
  };

  const showSlide = (index) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("popup-portfolio-slider__slide-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    texts.forEach((text, textIndex) => {
      const isActive = textIndex === activeIndex;
      text.classList.toggle("popup-portfolio-text-active", isActive);
      text.setAttribute("aria-hidden", String(!isActive));
    });

    updateArrow(previousArrow, activeIndex === 0);
    updateArrow(nextArrow, activeIndex === slides.length - 1);
  };

  const getPortfolioFrame = (target) => {
    if (!(target instanceof Element)) return null;
    return target.closest(frameSelector);
  };

  [desktopSlider, mobileSlider].forEach((portfolioSlider) => {
    Array.from(portfolioSlider.querySelectorAll(frameSelector)).forEach((frame, frameIndex) => {
      frame.setAttribute("role", "button");
      frame.setAttribute("tabindex", "0");
      frame.setAttribute("aria-label", `Открыть работу портфолио ${frameIndex + 1}`);
    });
  });

  arrows.forEach((arrow, index) => {
    arrow.setAttribute("role", "button");
    arrow.setAttribute("aria-label", index === 0 ? "Предыдущая работа" : "Следующая работа");
  });
  slider?.setAttribute("role", "region");
  slider?.setAttribute("aria-label", "Работы портфолио");

  section.addEventListener("click", (event) => {
    const frame = getPortfolioFrame(event.target);
    if (!frame) return;

    const activeSlider = mobileQuery.matches ? mobileSlider : desktopSlider;
    const selectedIndex = Array.from(activeSlider.querySelectorAll(frameSelector)).indexOf(frame);
    if (selectedIndex !== -1 && selectedIndex < slides.length) showSlide(selectedIndex);
  });

  section.addEventListener("keydown", (event) => {
    const frame = getPortfolioFrame(event.target);
    if (!frame || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    frame.click();
  });

  popup.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest(popupArrowSelector);
    if (!arrow) return;
    showSlide(activeIndex + (arrow === previousArrow ? -1 : 1));
  });

  popup.addEventListener("keydown", (event) => {
    const arrow = event.target instanceof Element
      ? event.target.closest(popupArrowSelector)
      : null;

    if (arrow && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      arrow.click();
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  showSlide(0);
};

export default initializePortfolioModal;
