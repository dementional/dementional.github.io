import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const MEDIA_SELECTOR = "img.media, video.media";
const GROUP_SELECTOR = ".gallery, .project-gallery";
const LOCKED_CLASS = "is-locked";
const SWIPE_DISTANCE = 40;

const state = { items: [], index: 0, touchX: 0, touchY: 0 };

const Lightbox = {};

Lightbox.getGroup = function (media) {
	const group = media.closest(GROUP_SELECTOR);
	const items = group ? [...group.querySelectorAll(MEDIA_SELECTOR)] : [media];

	return items;
};

Lightbox.getCopy = function (media) {
	const isVideo = media.tagName === "VIDEO";
	const copy = Dom.create(isVideo ? "video" : "img");
	copy.src = media.currentSrc || media.src;

	if (isVideo) {
		copy.controls = true;
		copy.autoplay = true;
		copy.loop = true;
		copy.muted = true;
		copy.playsInline = true;
		copy.poster = media.poster;
		copy.currentTime = media.currentTime;
		copy.setAttribute("aria-label", media.getAttribute("aria-label") ?? "");

		return copy;
	}

	copy.alt = media.alt;

	return copy;
};

Lightbox.getHint = function (copy) {
	const hint = Dom.create("p", "lightbox-hint");
	const browse = Dom.create("span", "lightbox-hint-browse");

	hint.setAttribute("aria-hidden", "true");
	browse.append(Dom.create("kbd", null, "←"), " ", Dom.create("kbd", null, "→"), ` ${copy.browseHintText} `);
	hint.append(browse, Dom.create("kbd", null, "Esc"), ` ${copy.closeHintText}`);

	return hint;
};

Lightbox.setIndex = function (dialog, index, direction) {
	const count = state.items.length;
	const wrappedIndex = (index + count) % count;
	const stage = dialog.querySelector(".lightbox-stage");

	state.index = wrappedIndex;
	stage.dataset.direction = String(direction);
	stage.replaceChildren(Lightbox.getCopy(state.items[wrappedIndex]));
};

Lightbox.step = function (dialog, direction) {
	if (state.items.length < 2) return;

	Lightbox.setIndex(dialog, state.index + direction, direction);
};

Lightbox.onTouchStart = function (event) {
	const touch = event.touches[0];

	state.touchX = touch.clientX;
	state.touchY = touch.clientY;
};

Lightbox.onTouchEnd = function (dialog, event) {
	const touch = event.changedTouches[0];
	const deltaX = touch.clientX - state.touchX;
	const deltaY = touch.clientY - state.touchY;
	const isSwipe = Math.abs(deltaX) >= SWIPE_DISTANCE && Math.abs(deltaX) > Math.abs(deltaY);
	if (!(isSwipe)) return;

	Lightbox.step(dialog, -Math.sign(deltaX));
};

Lightbox.onOpen = function (dialog, media) {
	state.items = Lightbox.getGroup(media);

	dialog.classList.toggle("is-single", state.items.length < 2);
	Lightbox.setIndex(dialog, state.items.indexOf(media), 0);

	document.documentElement.classList.add(LOCKED_CLASS);
	dialog.showModal();
};

Lightbox.onClose = function (dialog) {
	document.documentElement.classList.remove(LOCKED_CLASS);
	dialog.querySelector(".lightbox-stage").replaceChildren();
};

Lightbox.init = function () {
	const copy = Site.lightbox;
	const dialog = Dom.create("dialog", "lightbox");
	const closeButton = Dom.create("button", "lightbox-button lightbox-close", "×");
	const previousButton = Dom.create("button", "lightbox-button lightbox-previous", "‹");
	const nextButton = Dom.create("button", "lightbox-button lightbox-next", "›");
	const stage = Dom.create("figure", "lightbox-stage");

	for (const button of [closeButton, previousButton, nextButton]) button.type = "button";
	closeButton.setAttribute("aria-label", copy.closeText);
	previousButton.setAttribute("aria-label", copy.previousText);
	nextButton.setAttribute("aria-label", copy.nextText);

	dialog.append(closeButton, previousButton, stage, nextButton, Lightbox.getHint(copy));
	document.body.append(dialog);

	closeButton.addEventListener("click", () => dialog.close());
	previousButton.addEventListener("click", () => Lightbox.step(dialog, -1));
	nextButton.addEventListener("click", () => Lightbox.step(dialog, 1));
	stage.addEventListener("touchstart", (event) => Lightbox.onTouchStart(event), { passive: true });
	stage.addEventListener("touchend", (event) => Lightbox.onTouchEnd(dialog, event));
	dialog.addEventListener("close", () => Lightbox.onClose(dialog));

	dialog.addEventListener("click", (event) => {
		const isOutside = event.target === dialog || event.target === stage;
		if (!(isOutside)) return;

		dialog.close();
	});

	dialog.addEventListener("keydown", (event) => {
		if (event.key === "ArrowLeft") Lightbox.step(dialog, -1);
		if (event.key === "ArrowRight") Lightbox.step(dialog, 1);
	});

	for (const media of document.querySelectorAll(MEDIA_SELECTOR)) {
		media.tabIndex = 0;
		media.setAttribute("role", "button");
		media.setAttribute("aria-haspopup", "dialog");

		media.addEventListener("click", () => Lightbox.onOpen(dialog, media));
		media.addEventListener("keydown", (event) => {
			const isActivate = event.key === "Enter" || event.key === " ";
			if (!(isActivate)) return;

			event.preventDefault();
			Lightbox.onOpen(dialog, media);
		});
	}
};

export default Lightbox;
