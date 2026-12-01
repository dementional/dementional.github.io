import Dom from "../Utility/Dom.js";

const FIREFLY_COUNT = 14;

const Fireflies = {};

Fireflies.getRandom = function (min, max) {
	const value = min + Math.random() * (max - min);

	return value;
};

Fireflies.init = function () {
	const field = Dom.create("div", "fireflies");

	field.setAttribute("aria-hidden", "true");

	for (let index = 0; index < FIREFLY_COUNT; index++) {
		const firefly = Dom.create("span", "firefly");

		firefly.style.left = `${Fireflies.getRandom(2, 98)}%`;
		firefly.style.top = `${Fireflies.getRandom(4, 96)}%`;
		firefly.style.setProperty("--wander-x", `${Fireflies.getRandom(-90, 90)}px`);
		firefly.style.setProperty("--wander-y", `${Fireflies.getRandom(-70, 70)}px`);
		firefly.style.setProperty("--wander-time", `${Fireflies.getRandom(9, 18)}s`);
		firefly.style.setProperty("--glow-time", `${Fireflies.getRandom(2.5, 5)}s`);
		firefly.style.setProperty("--glow-delay", `${Fireflies.getRandom(-5, 0)}s`);
		field.append(firefly);
	}

	document.body.prepend(field);
};

export default Fireflies;
