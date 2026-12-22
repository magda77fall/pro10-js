export const initializeEditAdminItem = (service, tableBody, itemForm, onSaved) => {
  let activeRequestId = 0;

  tableBody.addEventListener("click", async (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".action-change");
    if (!button || !tableBody.contains(button)) return;

    const itemId = button.closest(".table__row")?.dataset.key;
    if (!itemId) return;
    const requestId = ++activeRequestId;
    itemForm.status.textContent = "";
    itemForm.status.classList.remove("is-visible");
    button.disabled = true;

    try {
      const item = await service.getItem(itemId);
      if (requestId !== activeRequestId) return;
      itemForm.fill(item);
    } catch {
      if (requestId !== activeRequestId) return;
      itemForm.setError("Не удалось загрузить услугу. Проверьте соединение и попробуйте ещё раз.");
      itemForm.show();
    } finally {
      button.disabled = false;
    }
  });

  itemForm.form.addEventListener("submit", async (event) => {
    if (itemForm.form.dataset.method !== "PATCH") return;
    event.preventDefault();
    itemForm.status.textContent = "";
    itemForm.status.classList.remove("is-visible");

    let updatedFields;
    try {
      updatedFields = itemForm.getItem();
    } catch (error) {
      itemForm.setError(error.message);
      return;
    }

    const itemId = itemForm.form.dataset.itemId;
    const submitButton = itemForm.form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const updatedItem = await service.editItem(itemId, updatedFields);
      onSaved(updatedItem);
      itemForm.close();
    } catch {
      itemForm.setError("Не удалось сохранить услугу. Проверьте соединение и попробуйте ещё раз.");
    } finally {
      submitButton.disabled = false;
    }
  });
};
