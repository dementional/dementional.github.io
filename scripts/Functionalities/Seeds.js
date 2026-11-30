import Dom from "../Utility/Dom.js";

const SEED_COLORS = ["#ffcd6e", "#72a776", "#8fd6b4", "#cead86", "#ff7375"];
const MAX_SEEDS = 12;
const BLOCKED_TARGETS = "a, button, input, pre, p, li, h1, h2, h3, .card, .media, .tag, .rail, .hero-icon, .tabs";

const Seeds = {};

Seeds.isEmptyTarget = function (target) {
	const isEmptyTarget = !target.closest(BLOCKED_TARGETS);

	return isEmptyTarget;
};

Seeds.hasSelection = function () {
	const hasSelection = String(window.getSelection()).length > 0;

	return hasSelection;
};

Seeds.onClick = function (event) {
	if (Dom.isReducedMotion()) return;
	if (!(Seeds.isEmptyTarget(event.target))) return;
	if (Seeds.hasSelection()) return;
	if (document.querySelectorAll(".seed").length >= MAX_SEEDS) return;

	const seed = Dom.create("span", "seed");
	const drift = (Math.random() * 2 - 1) * 40;
	const spin = (Math.random() * 2 - 1) * 260;
	const color = SEED_COLORS[Math.floor(Math.random() * SEED_COLORS.length)];

	seed.setAttribute("aria-hidden", "true");
	seed.style.left = `${event.clientX}px`;
	seed.style.top = `${event.clientY}px`;
	seed.style.setProperty("--drift", `${drift}px`);
	seed.style.setProperty("--spin", `${spin}deg`);
	seed.style.setProperty("--seed", color);

	seed.addEventListener("animationend", () => seed.remove());
	document.body.append(seed);
};

Seeds.init = function () {
	document.addEventListener("click", (event) => Seeds.onClick(event));
};

export default Seeds;
