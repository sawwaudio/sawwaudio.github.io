// Keep the engraving legible without scripting or motion.
for (const plate of document.querySelectorAll("[data-plate]")) {
  const input = plate.querySelector("input");
  const moving = plate.querySelector(".moving");
  const update = () => {
    const n = Number(input.value) / 100;
    moving.setAttribute("transform", plate.dataset.plate === "sou"
      ? `translate(${40 * n - 20},0) rotate(${120 * n - 60})`
      : `rotate(${40 * n - 18}) scale(${.54 + .56 * n})`);
  };
  input.addEventListener("input", update);
  update();
  input.parentElement.hidden = false;
}
