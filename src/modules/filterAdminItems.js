import { renderAdminItems, renderAdminItemTypes } from "./renderAdminItems.js";

const sortableColumns = ["id", "type", "name", "units", "cost"];
const textCollator = new Intl.Collator("ru", { numeric: true, sensitivity: "base" });

const getNumericValue = (value) => {
  const match = String(value ?? "").match(/-?\d+(?:[.,]\d+)?/);
  return match ? Number(match[0].replace(",", ".")) : Number.NaN;
};

const compareItems = (left, right, column) => {
  if (column === "cost") {
    const leftCost = getNumericValue(left.cost);
    const rightCost = getNumericValue(right.cost);
    if (Number.isFinite(leftCost) && Number.isFinite(rightCost)) {
      return leftCost - rightCost;
    }
  }

  return textCollator.compare(String(left[column] ?? ""), String(right[column] ?? ""));
};

export const initializeAdminItemFilter = (items, typeFilter, searchInput, table, tableBody) => {
  let sortColumn = "";
  let sortDirection = 1;
  const headers = table.querySelectorAll("thead [data-sort-key]");

  const render = (selectedType = typeFilter.value) => {
    renderAdminItemTypes(items, typeFilter);
    typeFilter.value = Array.from(typeFilter.options).some((option) => option.value === selectedType)
      ? selectedType
      : "";

    const query = searchInput.value.trim().toLocaleLowerCase("ru");
    const visibleItems = items.filter((item) => {
      const matchesType = !typeFilter.value || item.type === typeFilter.value;
      const matchesSearch = !query ||
        `${item.type} ${item.name}`.toLocaleLowerCase("ru").includes(query);
      return matchesType && matchesSearch;
    });

    if (sortColumn) {
      visibleItems.sort((left, right) => sortDirection * compareItems(left, right, sortColumn));
    }
    renderAdminItems(visibleItems, tableBody);
  };

  typeFilter.addEventListener("change", () => render());
  searchInput.addEventListener("input", () => render());
  table.querySelector("thead")?.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const header = event.target.closest("[data-sort-key]");
    if (!header || !table.contains(header)) return;
    const column = header.dataset.sortKey;
    if (!sortableColumns.includes(column)) return;
    sortDirection = sortColumn === column ? -sortDirection : 1;
    sortColumn = column;
    headers.forEach((item) => {
      const isSelected = item === header;
      const direction = isSelected
        ? (sortDirection === 1 ? "ascending" : "descending")
        : "none";
      item.setAttribute("aria-sort", direction);
      item.querySelector(".icon-sort")?.classList.toggle(
        "sorting",
        direction === "descending",
      );
    });
    render();
  });
  table.querySelector("thead")?.addEventListener("keydown", (event) => {
    if (!(event.target instanceof Element)) return;
    const header = event.target.closest("[data-sort-key]");
    if (!header || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    header.click();
  });
  headers.forEach((header) => {
    header.setAttribute("tabindex", "0");
    header.setAttribute("aria-sort", "none");
    header.setAttribute("aria-label", `Сортировать по столбцу: ${header.textContent.trim()}`);
  });
  render();
  return render;
};
