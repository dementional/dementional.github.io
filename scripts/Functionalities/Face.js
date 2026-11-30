import Site from "../Configs/Site.js";

const WINK_TIME = 700;

let winkTimer = 0;

const Face = {};

Face.setWinking = function (face, isWinking) {
	face.textContent = isWinking ? Site.greeting.wink : Site.greeting.face;
	face.classList.toggle("is-winking", isWinking);
};

Face.onPointerEnter = function (face, event) {
	if (!(event.pointerType === "mouse")) return;

	Face.setWinking(face, true);
};

Face.onPointerLeave = function (face, event) {
	if (!(event.pointerType === "mouse")) return;

	Face.setWinking(face, false);
};

Face.onClick = function (face, event) {
	if (event.pointerType === "mouse") return;

	clearTimeout(winkTimer);
	Face.setWinking(face, true);
	winkTimer = setTimeout(() => Face.setWinking(face, false), WINK_TIME);
};

Face.init = function () {
	const greeting = document.getElementById("greeting");
	const face = greeting.querySelector(".face");
	if (!(face)) return;

	greeting.addEventListener("pointerenter", (event) => Face.onPointerEnter(face, event));
	greeting.addEventListener("pointerleave", (event) => Face.onPointerLeave(face, event));
	greeting.addEventListener("click", (event) => Face.onClick(face, event));
};

export default Face;
