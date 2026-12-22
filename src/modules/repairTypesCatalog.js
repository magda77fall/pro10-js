const dataUrl = "/api/items";
const categorySelector = ".popup-repair-types-nav__item";

const isCatalogItem = (item) =>
  item &&
  ["type", "name", "units"].every(
    (key) => typeof item[key] === "string" && item[key].trim().length > 0,
  ) &&
  ((typeof item.cost === "string" && item.cost.trim().length > 0) ||
    (typeof item.cost === "number" && Number.isFinite(item.cost)));

const createCell = (className, text) => {
  const cell = document.createElement("td");
  cell.className = className;
  cell.textContent = text;
  return cell;
};

const createUnitContent = (units) => {
  const fragment = document.createDocumentFragment();
  if (units === "м2") {
    fragment.append(document.createTextNode("м"));
    const power = document.createElement("sup");
    power.textContent = "2";
    fragment.append(power);
  } else {
    fragment.append(document.createTextNode(units));
  }
  return fragment;
};

const initializeRepairTypesCatalog = () => {
  const popup = document.querySelector(".popup-repair-types");
  if (!popup) return;

  const navigation = popup.querySelector(".nav-list-popup-repair");
  const tableContainer = popup.querySelector(".popup-repair-types-content-table");
  const table = tableContainer?.querySelector(".popup-repair-types-content-table__list");
  const body = table?.querySelector("tbody");
  const title = popup.querySelector("#switch-inner");
  const previousArrow = popup.querySelector("#nav-arrow-popup-repair_left");
  const nextArrow = popup.querySelector("#nav-arrow-popup-repair_right");
  if (!navigation || !tableContainer || !table || !body || !title) return;

  let itemsByCategory = new Map();
  let categoryNames = [];
  const status = document.createElement("p");
  status.className = "popup-repair-types-data-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  navigation.replaceChildren();
  tableContainer.replaceChildren(status);
  tableContainer.setAttribute("aria-busy", "true");
  status.textContent = "Загружаем список услуг…";

  const renderCategory = (category, categoryIndex) => {
    const items = itemsByCategory.get(category);
    if (!items) return;

    title.textContent = category;
    navigation.querySelectorAll(categorySelector).forEach((button, index) => {
      const isActive = index === categoryIndex;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    body.replaceChildren(...items.map((item, index) => {
      const row = document.createElement("tr");
      row.className = `mobile-row${index === 0 ? " showHide" : ""}`;
      row.setAttribute("tabindex", "0");
      row.setAttribute("aria-expanded", String(index === 0));
      row.append(createCell("repair-types-name", item.name));
      row.append(createCell("mobile-col-title tablet-hide desktop-hide", "Ед. измерения"));
      row.append(createCell("mobile-col-title tablet-hide desktop-hide", "Цена за ед."));

      const units = createCell("repair-types-value", "");
      units.append(createUnitContent(item.units));
      row.append(units);
      row.append(createCell("repair-types-value", `${item.cost} руб.`));
      return row;
    }));
    tableContainer.scrollTop = 0;
  };

  navigation.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(categorySelector);
    if (!button || !navigation.contains(button)) return;
    const categoryIndex = Array.from(navigation.children).indexOf(button);
    renderCategory(button.dataset.category, categoryIndex);
    button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  });

  const changeCategory = (direction) => {
    const activeIndex = Array.from(navigation.children).findIndex((button) =>
      button.classList.contains("active"),
    );
    const nextIndex = Math.max(0, Math.min(activeIndex + direction, categoryNames.length - 1));
    const button = navigation.children[nextIndex];
    if (!button) return;
    renderCategory(categoryNames[nextIndex], nextIndex);
    button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  previousArrow?.addEventListener("click", () => changeCategory(-1));
  nextArrow?.addEventListener("click", () => changeCategory(1));

  [previousArrow, nextArrow].forEach((arrow, index) => {
    if (!arrow) return;
    arrow.setAttribute("role", "button");
    arrow.setAttribute("tabindex", "0");
    arrow.setAttribute(
      "aria-label",
      index === 0 ? "Предыдущие категории" : "Следующие категории",
    );
    arrow.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      arrow.click();
    });
  });

  body.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest(".mobile-row");
    if (!row || !body.contains(row)) return;

    const isExpanded = !row.classList.contains("showHide");
    body.querySelectorAll(".mobile-row").forEach((item) => {
      const itemIsExpanded = item === row && isExpanded;
      item.classList.toggle("showHide", itemIsExpanded);
      item.setAttribute("aria-expanded", String(itemIsExpanded));
    });
  });

  body.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest(".mobile-row");
    if (!row || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    row.click();
  });

  fetch(dataUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Не удалось загрузить список услуг (HTTP ${response.status}).`);
      }
      return response.json();
    })
    .then((data) => {
      if (!Array.isArray(data) || data.length === 0 || !data.every(isCatalogItem)) {
        throw new Error("Список услуг содержит некорректные данные.");
      }

      itemsByCategory = data.reduce((categories, item) => {
        const category = item.type.trim();
        const categoryItems = categories.get(category) ?? [];
        categoryItems.push({
          name: item.name.trim(),
          units: item.units.trim(),
          cost: String(item.cost).trim(),
        });
        categories.set(category, categoryItems);
        return categories;
      }, new Map());

      categoryNames = Array.from(itemsByCategory.keys());
      const buttons = categoryNames.map((category, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `button_o popup-repair-types-nav__item${index === 0 ? " active" : ""}`;
        button.dataset.category = category;
        button.textContent = category;
        button.setAttribute("aria-pressed", String(index === 0));
        button.setAttribute("aria-controls", "repair-types-catalog");
        button.setAttribute("aria-label", `Показать услуги: ${category}`);
        return button;
      });

      navigation.replaceChildren(...buttons);
      navigation.style.minWidth = "max-content";
      navigation.style.flexWrap = "nowrap";
      tableContainer.id = "repair-types-catalog";
      tableContainer.replaceChildren(table);
      tableContainer.removeAttribute("aria-busy");
      status.remove();
      renderCategory(categoryNames[0], 0);
    })
    .catch((error) => {
      tableContainer.removeAttribute("aria-busy");
      tableContainer.replaceChildren(status);
      status.setAttribute("role", "alert");
      status.textContent = error instanceof Error
        ? error.message
        : "Не удалось загрузить список услуг.";
    });
};

export default initializeRepairTypesCatalog;
