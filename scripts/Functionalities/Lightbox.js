import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const MEDIA_SELECTOR = "img.media, video.media";
const GROUP_SELECTOR = ".gallery, .project-gallery";
const LOCKED_CLASS = "is-locked";

const state = { items: [], index: 0 };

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
		copy.setAttribute("aria-label", media.getAttribute("aria-label") ?? "");

		return copy;
	}

	copy.alt = media.alt;

	return copy;
};

Lightbox.setIndex = function (dialog, index) {
	const count = state.items.length;
	const wrappedIndex = (index + count) % count;
	const stage = dialog.querySelector(".lightbox-stage");

	state.index = wrappedIndex;
	stage.replaceChildren(Lightbox.getCopy(state.items[wrappedIndex]));
};

Lightbox.onOpen = function (dialog, media) {
	state.items = Lightbox.getGroup(media);

	dialog.classList.toggle("is-single", state.items.length < 2);
	Lightbox.setIndex(dialog, state.items.indexOf(media));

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

	dialog.append(closeButton, previousButton, stage, nextButton);
	document.body.append(dialog);

	closeButton.addEventListener("click", () => dialog.close());
	previousButton.addEventListener("click", () => Lightbox.setIndex(dialog, state.index - 1));
	nextButton.addEventListener("click", () => Lightbox.setIndex(dialog, state.index + 1));
	dialog.addEventListener("close", () => Lightbox.onClose(dialog));

	dialog.addEventListener("click", (event) => {
		const isOutside = event.target === dialog || event.target === stage;
		if (!(isOutside)) return;

		dialog.close();
	});

	dialog.addEventListener("keydown", (event) => {
		if (event.key === "ArrowLeft") Lightbox.setIndex(dialog, state.index - 1);
		if (event.key === "ArrowRight") Lightbox.setIndex(dialog, state.index + 1);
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
