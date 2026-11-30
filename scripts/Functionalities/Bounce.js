import Dom from "../Utility/Dom.js";

const EDGE_SLACK = 1;
const SWIPE_DISTANCE = 24;

let touchY = 0;

const Bounce = {};

Bounce.getEdge = function (direction) {
	const page = document.documentElement;
	const isAtTop = window.scrollY <= EDGE_SLACK;
	const isAtBottom = window.scrollY + window.innerHeight >= page.scrollHeight - EDGE_SLACK;
	const edge = direction < 0 && isAtTop ? "top" : direction > 0 && isAtBottom ? "bottom" : null;

	return edge;
};

Bounce.setSquished = function (thumb, direction) {
	if (Dom.isReducedMotion()) return;
	if (thumb.classList.contains("is-squished")) return;

	const edge = Bounce.getEdge(direction);
	if (!(edge)) return;

	thumb.dataset.edge = edge;
	thumb.classList.add("is-squished");
};

Bounce.onTouchStart = function (event) {
	touchY = event.touches[0].clientY;
};

Bounce.onTouchMove = function (thumb, event) {
	const delta = touchY - event.touches[0].clientY;
	if (Math.abs(delta) < SWIPE_DISTANCE) return;

	Bounce.setSquished(thumb, Math.sign(delta));
};

Bounce.init = function () {
	const thumb = document.querySelector(".rail-thumb");
	if (!(thumb)) return;

	window.addEventListener("wheel", (event) => Bounce.setSquished(thumb, Math.sign(event.deltaY)), { passive: true });
	window.addEventListener("touchstart", (event) => Bounce.onTouchStart(event), { passive: true });
	window.addEventListener("touchmove", (event) => Bounce.onTouchMove(thumb, event), { passive: true });
	thumb.addEventListener("animationend", () => thumb.classList.remove("is-squished"));
};

export default Bounce;
