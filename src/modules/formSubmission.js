const formSelector = ".feedback__form, .feedback-block__form";
const fallbackErrorMessage =
  "Не удалось отправить форму. Проверьте соединение и попробуйте ещё раз.";

const getStatusElement = (form) => {
  let status = form.querySelector(".form-status");
  if (status) return status;

  status = document.createElement("p");
  status.className = "form-status";
  status.setAttribute("role", "alert");
  status.setAttribute("aria-live", "polite");
  form.append(status);

  return status;
};

const submitForm = async (form) => {
  const consent = form.querySelector('input[name="consent"]');
  if (!form.reportValidity() || !consent?.checked) {
    consent?.reportValidity();
    return;
  }

  const submitButtons = [
    ...form.querySelectorAll('button[type="submit"], button:not([type])'),
  ];
  const disabledStates = submitButtons.map((button) => button.disabled);
  const status = getStatusElement(form);
  status.textContent = "";
  form.setAttribute("aria-busy", "true");
  submitButtons.forEach((button) => {
    button.disabled = true;
  });

  try {
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.formId = form.id;

    let response;
    try {
      response = await fetch("./server.php", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } catch {
      status.textContent = fallbackErrorMessage;
      return;
    }

    let result;
    try {
      result = await response.json();
    } catch {
      status.textContent = "Сервер вернул некорректный ответ.";
      return;
    }

    if (
      !response.ok ||
      typeof result !== "object" ||
      result === null ||
      result.success !== true
    ) {
      status.textContent =
        result && typeof result.message === "string"
          ? result.message
          : fallbackErrorMessage;
      return;
    }

    form.reset();
    document.dispatchEvent(
      new CustomEvent("popup:open", { detail: "popup-thank" }),
    );
  } finally {
    form.removeAttribute("aria-busy");
    submitButtons.forEach((button, index) => {
      button.disabled = disabledStates[index];
    });
  }
};

const initializeFormSubmission = () => {
  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches(formSelector)) {
      return;
    }

    event.preventDefault();
    void submitForm(form);
  });
};

export default initializeFormSubmission;
