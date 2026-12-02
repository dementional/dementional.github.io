import Dom from "../Utility/Dom.js";

const REVEAL_SELECTOR = ".section-title, .sub-title, .samples-head, .samples-media, .divider, .showcase, .project, .cards > .card, .gallery > .media, .price-card";
const HERO_SELECTOR = ".hero-icon, .greeting, .intro, .facts, .contacts";
const HERO_STEP = 110;
const STAGGER_GROUPS = ".gallery, .cards, .projects";
const STAGGER_STEP = 70;
const STAGGER_LIMIT = 5;
const REVEAL_CLASS = "reveal";
const VISIBLE_CLASS = "is-visible";

const state = { observer: null };

const Reveal = {};

Reveal.getDelay = function (element) {
	const group = element.parentElement.closest(STAGGER_GROUPS);
	const index = group ? [...element.parentElement.children].indexOf(element) : 0;
	const delay = Math.min(index, STAGGER_LIMIT) * STAGGER_STEP;

	return delay;
};

Reveal.onIntersect = function (observer, entries) {
	for (const entry of entries) {
		if (!(entry.isIntersecting)) continue;

		entry.target.classList.add(VISIBLE_CLASS);
		observer.unobserve(entry.target);
	}
};

Reveal.observe = function (elements) {
	const observer = state.observer;
	if (!(observer)) return;

	for (const element of elements) {
		element.classList.add(REVEAL_CLASS);
		element.style.setProperty("--reveal-delay", `${Reveal.getDelay(element)}ms`);
		observer.observe(element);
	}
};

Reveal.init = function () {
	if (Dom.isReducedMotion()) return;

	const observer = new IntersectionObserver((entries) => Reveal.onIntersect(observer, entries), { rootMargin: "0px 0px -8% 0px" });

	state.observer = observer;
	Reveal.observe(document.querySelectorAll(REVEAL_SELECTOR));

	document.querySelectorAll(HERO_SELECTOR).forEach((element, index) => {
		element.classList.add(REVEAL_CLASS);
		element.style.setProperty("--reveal-delay", `${index * HERO_STEP}ms`);
		observer.observe(element);
	});
};

export default Reveal;
