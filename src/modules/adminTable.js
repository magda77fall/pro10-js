import { AdminItemService } from "./adminItemService.js";
import { initializeAdminItemForm } from "./adminItemForm.js";
import { initializeAdminItemFilter } from "./filterAdminItems.js";
import { initializeAddAdminItem } from "./addAdminItem.js";
import { initializeEditAdminItem } from "./editAdminItem.js";
import { initializeRemoveAdminItem } from "./removeAdminItem.js";

export const initializeAdminTable = async (apiUrl) => {
  const tableBody = document.querySelector("#tbody");
  const typeFilter = document.querySelector("#typeItem");
  const searchInput = document.querySelector("#admin-search");
  const table = document.querySelector("#table");
  const status = document.querySelector("#admin-data-status");
  if (!tableBody || !typeFilter || !searchInput || !table || !status) return;

  const service = new AdminItemService(apiUrl);
  tableBody.replaceChildren();
  status.textContent = "Загружаем список услуг…";
  status.classList.add("is-visible");

  try {
    const items = await service.getItems();
    if (!Array.isArray(items) || !items.every((item) =>
      item &&
      ["id", "type", "name", "units", "cost"].every(
        (key) => item[key] !== undefined && item[key] !== null,
      ),
    )) {
      throw new Error("Сервер вернул некорректный список услуг.");
    }

    const refresh = initializeAdminItemFilter(items, typeFilter, searchInput, table, tableBody);
    const itemForm = initializeAdminItemForm();
    if (!itemForm) throw new Error("Не найдена форма редактирования услуг.");

    const updateItems = (updatedItem) => {
      const itemIndex = items.findIndex((item) => String(item.id) === String(updatedItem.id));
      if (itemIndex === -1) {
        items.push(updatedItem);
      } else {
        items[itemIndex] = updatedItem;
      }
      refresh(updatedItem.type);
    };
    const removeItem = (itemId) => {
      const itemIndex = items.findIndex((item) => String(item.id) === String(itemId));
      if (itemIndex !== -1) items.splice(itemIndex, 1);
      refresh();
    };

    status.textContent = "";
    status.classList.remove("is-visible");
    initializeAddAdminItem(service, itemForm, updateItems);
    initializeEditAdminItem(service, tableBody, itemForm, updateItems);
    initializeRemoveAdminItem(service, tableBody, status, removeItem);
  } catch {
    status.textContent = "Не удалось загрузить услуги. Проверьте, что JSON-server запущен, и обновите страницу.";
    status.classList.add("is-visible");
  }
};
