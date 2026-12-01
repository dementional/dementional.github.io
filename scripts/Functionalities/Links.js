import Dom from "../Utility/Dom.js";

const LINKED_CLASS = "is-linked";
const TARGET_CLASS = "is-target";
const TAB_HOLDERS = ".showcase, .samples";
const LINE_PATTERN = /^(.+?)(?:\/l(\d+))?$/;
const LOADED_EVENT = "sampleload";
const FADE_HEIGHT = 96;
const SETTLE_TIME = 2000;

const Links = {};

Links.getTarget = function (link) {
	const target = document.querySelector(`[data-link="${CSS.escape(link)}"]`);

	return target;
};

Links.getBehavior = function (isFirstLoad) {
	const isInstant = isFirstLoad || Dom.isReducedMotion();
	const behavior = isInstant ? "instant" : "smooth";

	return behavior;
};

Links.isHidden = function (number, pre) {
	const isHidden = number.getBoundingClientRect().bottom > pre.getBoundingClientRect().bottom - FADE_HEIGHT;

	return isHidden;
};

Links.setHash = function (link) {
	history.replaceState(null, "", `#${link}`);
};

Links.setPulsing = function (element) {
	element.classList.remove(LINKED_CLASS);
	void element.offsetWidth;
	element.classList.add(LINKED_CLASS);

	element.addEventListener("animationend", function onEnd(event) {
		if (!(event.target === element)) return;

		element.classList.remove(LINKED_CLASS);
		element.removeEventListener("animationend", onEnd);
	});
};

Links.setMarkedLine = function (number) {
	for (const marked of document.querySelectorAll(`.code-line.${TARGET_CLASS}`)) marked.classList.remove(TARGET_CLASS);

	number.classList.add(TARGET_CLASS);
};

Links.setAnchored = function (element, block) {
	const observer = new ResizeObserver(() => element.scrollIntoView({ block, behavior: "instant" }));
	const stop = () => observer.disconnect();

	observer.observe(document.body);
	setTimeout(stop, SETTLE_TIME);
	window.addEventListener("wheel", stop, { once: true, passive: true });
	window.addEventListener("touchstart", stop, { once: true, passive: true });
	window.addEventListener("keydown", stop, { once: true });
};

Links.onLineReady = function (tab, line, isFirstLoad) {
	const panel = document.getElementById(tab.getAttribute("aria-controls"));
	const pre = panel.querySelector(".code");
	const number = panel.querySelectorAll(".code-line")[line - 1];
	if (!(number)) return;

	const frame = pre.closest(".code-frame");
	const isCollapsed = frame.classList.contains("is-collapsed");

	if (isCollapsed && Links.isHidden(number, pre)) frame.querySelector(".collapse-button").click();

	Links.setHash(`${tab.dataset.link}/l${line}`);
	Links.setMarkedLine(number);
	number.scrollIntoView({ block: "center", behavior: Links.getBehavior(isFirstLoad) });
	if (isFirstLoad) Links.setAnchored(number, "center");
};

Links.onLine = function (tab, line, isFirstLoad) {
	const panel = document.getElementById(tab.getAttribute("aria-controls"));

	tab.click();

	if (panel.querySelector(".code-lines")) {
		Links.onLineReady(tab, line, isFirstLoad);

		return;
	}

	panel.addEventListener(LOADED_EVENT, () => Links.onLineReady(tab, line, isFirstLoad), { once: true });
};

Links.onLineClick = function (event) {
	const number = event.target.closest(".code-line");
	if (!(number)) return;

	event.preventDefault();
	Links.setHash(number.getAttribute("href").slice(1));
	Links.setMarkedLine(number);
};

Links.onHashChange = function (isFirstLoad) {
	const hash = decodeURIComponent(location.hash.slice(1));
	if (!(hash)) return;

	const [, link, line] = hash.match(LINE_PATTERN);
	const target = Links.getTarget(link);
	if (!(target)) return;

	const isTab = target.getAttribute("role") === "tab";

	if (isTab && line) {
		Links.onLine(target, Number(line), isFirstLoad);

		return;
	}

	const holder = isTab ? target.closest(TAB_HOLDERS) : target;

	if (isTab) target.click();
	holder.scrollIntoView({ block: "start", behavior: Links.getBehavior(isFirstLoad) });
	if (isFirstLoad) Links.setAnchored(holder, "start");
	Links.setPulsing(holder);
};

Links.init = function () {
	for (const tab of document.querySelectorAll("[role='tab'][data-link]")) {
		tab.addEventListener("click", () => Links.setHash(tab.dataset.link));
	}

	document.addEventListener("click", (event) => Links.onLineClick(event));
	window.addEventListener("hashchange", () => Links.onHashChange(false));
	Links.onHashChange(true);
};

export default Links;
