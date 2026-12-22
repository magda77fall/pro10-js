const popupTriggers = [
  [".menu__title, .menu__icon", "popup-menu"],
  [".button_wide", "popup-consultation"],
  [".link-privacy", "popup-privacy"],
  [".link-list-repair, .link-list-menu", "popup-repair-types"],
  [".portfolio-slider__slide-frame", "popup-portfolio"],
  [".transparency-item__img", "popup-transparency"],
];

const initializePopups = () => {
  const popups = [...document.querySelectorAll(".popup")];
  if (popups.length === 0) return;

  let previousBodyOverflow = "";

  const closePopups = () => {
    popups.forEach((popup) => {
      popup.style.visibility = "hidden";
      popup.setAttribute("aria-hidden", "true");
      popup.removeAttribute("aria-modal");
      popup.classList.remove("is-open");
    });
    document.body.style.overflow = previousBodyOverflow;
  };

  const openPopup = (popup) => {
    closePopups();
    previousBodyOverflow = document.body.style.overflow;
    popup.style.visibility = "visible";
    popup.setAttribute("aria-hidden", "false");
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };

  popups.forEach((popup) => {
    popup.setAttribute("aria-hidden", "true");
  });

  document.addEventListener("popup:open", (event) => {
    if (typeof event.detail !== "string") return;

    const popup = popups.find((item) =>
      item.classList.contains(event.detail),
    );
    if (popup) openPopup(popup);
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const openTrigger = popupTriggers.find(([selector]) =>
      target.closest(selector),
    );

    if (openTrigger) {
      const popup = document.querySelector(`.${openTrigger[1]}`);
      if (popup) {
        event.preventDefault();
        openPopup(popup);
        return;
      }
    }

    const popup = target.closest(".popup");
    if (popup && (target === popup || target.closest(".close"))) {
      closePopups();
      return;
    }

    if (target.closest(".menu-link[href^='#']")) {
      closePopups();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopups();
  });
};

export default initializePopups;
