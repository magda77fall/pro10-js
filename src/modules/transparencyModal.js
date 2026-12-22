const documentSelector = ".transparency-item__img";
const popupArrowSelector = "#transparency_left, #transparency_right";

const initializeTransparencyModal = () => {
  const section = document.querySelector("#transparency");
  const popup = document.querySelector(".popup-transparency");
  if (!section || !popup) return;

  const items = Array.from(section.querySelectorAll(".transparency-item"));
  const slider = popup.querySelector(".popup-transparency-slider");
  const slides = Array.from(slider?.querySelectorAll(".popup-transparency-slider__slide") ?? []);
  const previousArrow = popup.querySelector("#transparency_left");
  const nextArrow = popup.querySelector("#transparency_right");
  if (items.length === 0 || slides.length === 0 || !previousArrow || !nextArrow) return;

  let activeIndex = 0;

  const updateSlide = (index) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("popup-transparency-slider__slide-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    previousArrow.setAttribute("aria-disabled", String(activeIndex === 0));
    nextArrow.setAttribute("aria-disabled", String(activeIndex === slides.length - 1));
  };

  slides.forEach((slide, index) => {
    const desktopImage = slide.querySelector("img.mobile-hide");
    const mobileImage = slide.querySelector("img.tablet-hide.desktop-hide");
    const title = items[index]?.querySelector(".transparency-item__title")?.textContent.trim();

    if (desktopImage && mobileImage) {
      mobileImage.src = desktopImage.src;
      mobileImage.alt = title || `Документ ${index + 1}`;
    }

    slide.querySelectorAll("img").forEach((image) => {
      image.draggable = false;
    });
  });

  items.forEach((item, index) => {
    const image = item.querySelector(documentSelector);
    if (!image) return;
    const title = item.querySelector(".transparency-item__title")?.textContent.trim();
    image.setAttribute("role", "button");
    image.setAttribute("tabindex", "0");
    image.setAttribute("aria-label", `Открыть документ: ${title || index + 1}`);
  });

  slider.id = "popup-transparency-slider";
  slider?.setAttribute("role", "region");
  slider?.setAttribute("aria-label", "Документы компании");
  popup.setAttribute("aria-label", "Просмотр документов");
  [previousArrow, nextArrow].forEach((arrow, index) => {
    arrow.setAttribute("role", "button");
    arrow.setAttribute("tabindex", "0");
    arrow.setAttribute("aria-controls", "popup-transparency-slider");
    arrow.setAttribute("aria-label", index === 0 ? "Предыдущий документ" : "Следующий документ");
  });

  section.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const image = event.target.closest(documentSelector);
    if (!image) return;

    const item = image.closest(".transparency-item");
    const index = items.indexOf(item);
    if (index >= 0 && index < slides.length) updateSlide(index);
  });

  section.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element) || (event.key !== "Enter" && event.key !== " ")) return;
    const image = event.target.closest(documentSelector);
    if (!image) return;
    event.preventDefault();
    image.click();
  });

  popup.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest(popupArrowSelector);
    if (!arrow) return;
    updateSlide(activeIndex + (arrow === previousArrow ? -1 : 1));
  });

  popup.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element)) return;
    const arrow = event.target.closest(popupArrowSelector);
    if (arrow && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      arrow.click();
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      updateSlide(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  updateSlide(0);
};

export default initializeTransparencyModal;
