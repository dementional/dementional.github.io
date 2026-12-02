const VIDEO_PATTERN = /\.(mp4|webm)$/i;
const MARK_PATTERN = /\{\{(.+?)\}\}/;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SLUG_PATTERN = /[^a-z0-9]+/g;
const ANIMATION_TIMEOUT = 700;
const EYE_ICON = "icon icon-eye";
const EYE_OFF_ICON = "icon icon-eye-off";

const Dom = {};

Dom.animate = function (element, className) {
	const promise = new Promise((resolve) => {
		let timer = 0;

		const onEnd = (event) => {
			if (event && event.target !== element) return;

			clearTimeout(timer);
			element.removeEventListener("animationend", onEnd);
			resolve();
		};

		timer = setTimeout(onEnd, ANIMATION_TIMEOUT);
		element.addEventListener("animationend", onEnd);
		element.classList.add(className);
	});

	return promise;
};

Dom.restartAnimation = function (element, className) {
	element.classList.remove(className);
	void element.getBoundingClientRect();
	element.classList.add(className);
};

Dom.isVideo = function (source) {
	const isVideo = VIDEO_PATTERN.test(source);

	return isVideo;
};

Dom.isReducedMotion = function () {
	const isReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

	return isReducedMotion;
};

Dom.getSlug = function (text) {
	const slug = text.toLowerCase().replace(SLUG_PATTERN, "-").replace(/^-|-$/g, "");

	return slug;
};

Dom.create = function (tagName, className, text) {
	const element = document.createElement(tagName);

	if (className) element.className = className;
	if (text) element.textContent = text;

	return element;
};

Dom.createMarked = function (tagName, className, text) {
	const element = Dom.create(tagName, className);
	const parts = text.split(MARK_PATTERN);

	parts.forEach((part, index) => {
		if (!(part)) return;

		const isMarked = index % 2 === 1;
		element.append(isMarked ? Dom.create("span", "outline", part) : part);
	});

	return element;
};

Dom.createLink = function (className, text, url) {
	const link = Dom.create("a", className, text);
	link.href = url;

	return link;
};

Dom.createIconLink = function (className, text, url, iconName) {
	const link = Dom.createLink(className, text, url);
	const icon = Dom.create("span", `icon icon-${iconName}`);

	icon.setAttribute("aria-hidden", "true");
	link.prepend(icon);

	return link;
};

Dom.createGallery = function (galleryInfo, className) {
	const gallery = Dom.create("div", className);
	for (const mediaInfo of galleryInfo) gallery.append(Dom.createMedia(mediaInfo));

	return gallery;
};

Dom.createLinkedText = function (tagName, className, text, linkText, url) {
	if (!(url)) return Dom.create(tagName, className, text);

	const element = Dom.create(tagName, className);
	const [before, after] = text.split("{link}");
	const link = Dom.createLink("text-link", linkText, url);

	element.append(before, link, after ?? "");

	return element;
};

Dom.createMedia = function (mediaInfo, className) {
	const source = mediaInfo.source;
	const name = mediaInfo.name;
	const poster = mediaInfo.poster;

	if (!(source)) {
		const placeholder = Dom.create("div", `media placeholder ${className ?? ""}`);
		placeholder.setAttribute("role", "img");
		placeholder.setAttribute("aria-label", `Placeholder for ${name}`);
		placeholder.append(Dom.create("span", null, name));

		return placeholder;
	}

	const isVideo = Dom.isVideo(source);
	const media = Dom.create(isVideo ? "video" : "img", `media ${className ?? ""}`);
	media.src = source;

	if (isVideo) {
		media.muted = true;
		media.loop = true;
		media.preload = "metadata";
		media.playsInline = true;
		media.setAttribute("aria-label", name);
		if (poster) media.poster = poster;

		return media;
	}

	media.alt = name;
	media.loading = "lazy";

	return media;
};

Dom.setRevealed = function (input, isRevealed) {
	const button = input.nextElementSibling;

	input.type = isRevealed ? "text" : "password";
	button.firstElementChild.className = isRevealed ? EYE_OFF_ICON : EYE_ICON;
	button.setAttribute("aria-pressed", String(isRevealed));
};

Dom.createSecret = function (input, label) {
	const secret = Dom.create("span", "secret");
	const button = Dom.create("button", "secret-toggle");
	const icon = Dom.create("span");

	icon.setAttribute("aria-hidden", "true");
	button.type = "button";
	button.setAttribute("aria-label", label);
	button.append(icon);
	input.replaceWith(secret);
	secret.append(input, button);
	Dom.setRevealed(input, false);

	button.addEventListener("pointerdown", (event) => event.preventDefault());
	button.addEventListener("click", () => Dom.setRevealed(input, input.type === "password"));

	return secret;
};

export default Dom;
