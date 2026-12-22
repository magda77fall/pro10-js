const initializeHeaderContacts = () => {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const toggle = target.closest(".header-contacts__arrow");
    if (!toggle) return;

    const contacts = toggle.closest(".header-contacts");
    const phonePanel = contacts?.querySelector(
      ".header-contacts__phone-number-accord",
    );
    if (!contacts || !phonePanel) return;

    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isExpanded));
    phonePanel.setAttribute("aria-hidden", String(isExpanded));
    contacts.classList.toggle("is-open", !isExpanded);
  });
};

export default initializeHeaderContacts;
