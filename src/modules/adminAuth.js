const clearLoginErrors = (form, status) => {
  form.querySelectorAll(".label").forEach((label) => label.classList.remove("has-error"));
  form.querySelectorAll("input").forEach((input) => input.removeAttribute("aria-invalid"));
  status.textContent = "";
  status.classList.remove("is-visible");
};

export const initializeAdminLogin = (apiUrl) => {
  const form = document.querySelector("#admin-login-form");
  if (!form) return;

  const username = form.querySelector("#name");
  const password = form.querySelector("#password");
  const submitButton = form.querySelector('button[type="submit"]');
  const status = form.querySelector(".auth-status");
  if (!username || !password || !submitButton || !status) return;

  form.addEventListener("input", () => clearLoginErrors(form, status));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearLoginErrors(form, status);
    submitButton.disabled = true;

    try {
      const params = new URLSearchParams({
        login: username.value,
        password: password.value,
      });
      const response = await fetch(`${apiUrl}/auth/login?${params}`, {
        cache: "no-store",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const result = await response.json();

      if (response.ok && result.authenticated === false && !result.error) {
        form.querySelectorAll(".label").forEach((label) => label.classList.add("has-error"));
        username.setAttribute("aria-invalid", "true");
        password.setAttribute("aria-invalid", "true");
        username.value = "";
        password.value = "";
        username.focus();
        return;
      }

      if (!response.ok || result.error || result.authenticated !== true) {
        if (result.error === "Authentication is not configured") {
          throw new Error("Задайте ADMIN_USERNAME и ADMIN_PASSWORD при запуске JSON-server.");
        }
        throw new Error("Сервис входа недоступен. Проверьте настройки и повторите попытку.");
      }

      window.location.assign("./table.html");
    } catch (error) {
      status.textContent = error instanceof Error
        ? error.message
        : "Не удалось проверить имя и пароль. Попробуйте ещё раз.";
      status.classList.add("is-visible");
    } finally {
      submitButton.disabled = false;
    }
  });
};

export const guardAdminTable = async (apiUrl, onAuthenticated) => {
  try {
    const response = await fetch(`${apiUrl}/auth/session`, {
      cache: "no-store",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    const session = await response.json();

    if (!response.ok || session.authenticated !== true) {
      window.location.replace("./index.html");
      return;
    }
    await onAuthenticated();
  } catch {
    window.location.replace("./index.html");
  }
};
