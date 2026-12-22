const formulaIconSelector = ".formula .formula-item__icon";

const getFormulaIcon = (target) => {
  if (!(target instanceof Element)) return null;
  return target.closest(formulaIconSelector);
};

const activateTooltip = (icon) => {
  const formulaItem = icon.closest(".formula-item");
  const tooltip = icon.querySelector(".formula-item-popup");
  if (!formulaItem || !tooltip) return;

  formulaItem.classList.add("active-item");
  icon.classList.toggle("tooltip-below", tooltip.getBoundingClientRect().top < 12);
};

const deactivateTooltip = (icon) => {
  icon.classList.remove("tooltip-below");
  icon.closest(".formula-item")?.classList.remove("active-item");
};

const initializeFormulaTooltips = () => {
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;

    const icon = getFormulaIcon(event.target);
    if (!icon || (event.relatedTarget instanceof Node && icon.contains(event.relatedTarget))) {
      return;
    }

    activateTooltip(icon);
  });

  document.addEventListener("pointerout", (event) => {
    const icon = getFormulaIcon(event.target);
    if (!icon || (event.relatedTarget instanceof Node && icon.contains(event.relatedTarget))) {
      return;
    }

    deactivateTooltip(icon);
  });
};

export default initializeFormulaTooltips;
