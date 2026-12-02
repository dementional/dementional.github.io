import Dom from "../Utility/Dom.js";

const SEED_COLORS = ["var(--seed-1)", "var(--seed-2)", "var(--seed-3)", "var(--seed-4)", "var(--seed-5)"];
const MAX_SEEDS = 12;
const BLOCKED_TARGETS = ".lightbox";

const Seeds = {};

Seeds.isAllowedTarget = function (target) {
	const isAllowedTarget = !target.closest(BLOCKED_TARGETS);

	return isAllowedTarget;
};

Seeds.hasSelection = function () {
	const hasSelection = String(window.getSelection()).length > 0;

	return hasSelection;
};

Seeds.spawn = function (x, y) {
	if (Dom.isReducedMotion()) return;
	if (document.querySelectorAll(".seed").length >= MAX_SEEDS) return;

	const seed = Dom.create("span", "seed");
	const drift = (Math.random() * 2 - 1) * 40;
	const spin = (Math.random() * 2 - 1) * 260;
	const color = SEED_COLORS[Math.floor(Math.random() * SEED_COLORS.length)];

	seed.setAttribute("aria-hidden", "true");
	seed.style.left = `${x}px`;
	seed.style.top = `${y}px`;
	seed.style.setProperty("--drift", `${drift}px`);
	seed.style.setProperty("--spin", `${spin}deg`);
	seed.style.setProperty("--seed", color);

	seed.addEventListener("animationend", () => seed.remove());
	document.body.append(seed);
};

Seeds.onClick = function (event) {
	if (!(Seeds.isAllowedTarget(event.target))) return;
	if (Seeds.hasSelection()) return;

	Seeds.spawn(event.clientX, event.clientY);
};

Seeds.init = function () {
	document.addEventListener("click", (event) => Seeds.onClick(event));
};

export default Seeds;
