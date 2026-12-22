const initializeAccordions = () => {
  const headings = [...document.querySelectorAll(".accordion .title_block")];
  let hasActiveHeading = false;

  headings.forEach((heading) => {
    const isActive = heading.classList.contains("msg-active") && !hasActiveHeading;
    heading.classList.toggle("msg-active", isActive);
    hasActiveHeading ||= isActive;
    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.setAttribute(
      "aria-expanded",
      String(isActive),
    );
  });

  const toggleHeading = (heading) => {
    const isExpanded = !heading.classList.contains("msg-active");

    headings.forEach((item) => {
      const isActive = item === heading && isExpanded;
      item.classList.toggle("msg-active", isActive);
      item.setAttribute("aria-expanded", String(isActive));
    });
  };

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const heading = target.closest(".accordion .title_block");
    if (heading) toggleHeading(heading);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    const target = event.target;
    if (!(target instanceof Element)) return;

    const heading = target.closest(".accordion .title_block");
    if (!heading) return;

    event.preventDefault();
    toggleHeading(heading);
  });
};

export default initializeAccordions;
