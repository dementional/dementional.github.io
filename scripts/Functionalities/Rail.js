import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const INSET_PROPERTY = "--rail-inset";
const MIN_THUMB_HEIGHT = 40;

const entries = [];
const state = { isDragging: false, grabOffset: 0 };

const Rail = {};

Rail.getSnapped = function (value) {
	const pixelRatio = window.devicePixelRatio || 1;
	const snapped = Math.round(value * pixelRatio) / pixelRatio;

	return snapped;
};

Rail.getMetrics = function (rail) {
	const page = document.documentElement;
	const inset = parseFloat(getComputedStyle(rail).getPropertyValue(INSET_PROPERTY)) || 0;
	const mark = rail.querySelector(".rail-mark");
	const markInset = mark ? parseFloat(getComputedStyle(mark).left) : inset;
	const viewHeight = window.innerHeight;
	const scrollRange = Math.max(page.scrollHeight - viewHeight, 0);
	const railHeight = rail.getBoundingClientRect().height - rail.clientTop * 2;
	const trackHeight = railHeight - inset * 2;
	const viewRatio = viewHeight / page.scrollHeight;
	const thumbHeight = Rail.getSnapped(Math.min(Math.max(trackHeight * viewRatio, MIN_THUMB_HEIGHT), trackHeight));
	const travel = trackHeight - thumbHeight;
	const metrics = { inset, markInset, scrollRange, trackHeight, thumbHeight, travel };

	return metrics;
};

Rail.getScrollRatio = function (metrics, scrollY) {
	const clampedY = Math.min(Math.max(scrollY, 0), metrics.scrollRange);
	const scrollRatio = metrics.scrollRange > 0 ? clampedY / metrics.scrollRange : 0;

	return scrollRatio;
};

Rail.getThumbOffset = function (metrics, scrollY) {
	const offset = metrics.inset + Rail.getScrollRatio(metrics, scrollY) * metrics.travel;

	return offset;
};

Rail.getThumbCenter = function (metrics, scrollY) {
	const center = Rail.getThumbOffset(metrics, scrollY) + metrics.thumbHeight / 2;

	return center;
};

Rail.getSectionTop = function (section) {
	const top = section.getBoundingClientRect().top + window.scrollY;

	return top;
};

Rail.getVisible = function () {
	const visible = entries.filter((entry) => !(entry.section.hidden));

	return visible;
};

Rail.getCurrent = function () {
	const visible = Rail.getVisible();
	const middle = window.scrollY + window.innerHeight / 2;
	const current = visible.findLast((entry) => Rail.getSectionTop(entry.section) <= middle) ?? visible[0];

	return current;
};

Rail.setLayout = function (rail) {
	const metrics = Rail.getMetrics(rail);
	const halfView = window.innerHeight / 2;
	const markEnd = metrics.inset * 2 + metrics.trackHeight - metrics.markInset;
	const visible = Rail.getVisible();

	for (const entry of entries) {
		entry.mark.hidden = entry.section.hidden;
		if (entry.label) entry.label.hidden = entry.section.hidden;
	}

	visible.forEach((entry, index) => {
		const nextEntry = visible[index + 1];
		const top = index === 0 ? metrics.markInset : Rail.getThumbCenter(metrics, Rail.getSectionTop(entry.section) - halfView);
		const bottom = nextEntry ? Rail.getThumbCenter(metrics, Rail.getSectionTop(nextEntry.section) - halfView) : markEnd;

		entry.mark.classList.toggle("is-first", index === 0);
		entry.mark.classList.toggle("is-last", !(nextEntry));
		entry.mark.style.top = `${top}px`;
		entry.mark.style.height = `${Math.max(bottom - top, 0)}px`;
		if (!(entry.label)) return;

		entry.label.style.top = `${Rail.getThumbCenter(metrics, Rail.getSectionTop(entry.section))}px`;
	});

	Rail.onScroll(rail);
};

Rail.onScroll = function (rail) {
	const metrics = Rail.getMetrics(rail);
	const thumb = rail.querySelector(".rail-thumb");
	const current = Rail.getCurrent();

	thumb.style.setProperty("--thumb-height", `${metrics.thumbHeight}px`);
	thumb.style.setProperty("--thumb-ratio", Rail.getScrollRatio(metrics, window.scrollY));
	thumb.style.background = current.info.color;

	for (const entry of entries) {
		if (!(entry.label)) continue;
		entry.label.classList.toggle("is-current", entry === current);
	}
};

Rail.getScrollTop = function (rail, clientY, grabOffset) {
	const metrics = Rail.getMetrics(rail);
	const bounds = rail.getBoundingClientRect();
	const thumbTop = clientY - bounds.top - rail.clientTop - metrics.inset - grabOffset;
	const scrollRatio = metrics.travel > 0 ? Math.min(Math.max(thumbTop / metrics.travel, 0), 1) : 0;
	const scrollTop = scrollRatio * metrics.scrollRange;

	return scrollTop;
};

Rail.onPointerDown = function (rail, event) {
	if (event.button !== 0) return;

	const thumb = rail.querySelector(".rail-thumb");
	const isOnThumb = event.target === thumb;
	const thumbBounds = thumb.getBoundingClientRect();

	event.preventDefault();
	state.isDragging = true;
	state.grabOffset = isOnThumb ? event.clientY - thumbBounds.top : thumbBounds.height / 2;
	rail.setPointerCapture(event.pointerId);
	rail.classList.add("is-dragging");

	if (isOnThumb) return;

	window.scrollTo({ top: Rail.getScrollTop(rail, event.clientY, state.grabOffset), behavior: "smooth" });
};

Rail.onPointerMove = function (rail, event) {
	if (!(state.isDragging)) return;

	window.scrollTo({ top: Rail.getScrollTop(rail, event.clientY, state.grabOffset), behavior: "instant" });
};

Rail.onPointerUp = function (rail) {
	state.isDragging = false;
	rail.classList.remove("is-dragging");
};

Rail.init = function () {
	const rail = document.getElementById("rail");

	for (const sectionInfo of Site.sections) {
		const section = document.getElementById(sectionInfo.id);
		const mark = Dom.create("span", "rail-mark");

		mark.style.background = sectionInfo.color;
		rail.append(mark);

		const entry = { info: sectionInfo, section, mark, label: null };
		entries.push(entry);
		if (!(sectionInfo.axis)) continue;

		const label = Dom.create("button", "rail-label", sectionInfo.axis);
		label.type = "button";
		label.style.color = sectionInfo.color;
		label.setAttribute("aria-label", sectionInfo.name);
		label.append(Dom.create("span", "rail-tip", sectionInfo.name));

		label.addEventListener("pointerdown", (event) => event.stopPropagation());
		label.addEventListener("click", () => window.scrollTo({ top: Rail.getSectionTop(section), behavior: "smooth" }));

		entry.label = label;
		rail.append(label);
	}

	rail.addEventListener("pointerdown", (event) => Rail.onPointerDown(rail, event));
	rail.addEventListener("pointermove", (event) => Rail.onPointerMove(rail, event));
	rail.addEventListener("pointerup", () => Rail.onPointerUp(rail));
	rail.addEventListener("pointercancel", () => Rail.onPointerUp(rail));
	window.addEventListener("scroll", () => Rail.onScroll(rail), { passive: true });

	new ResizeObserver(() => Rail.setLayout(rail)).observe(document.body);
	window.addEventListener("resize", () => Rail.setLayout(rail));

	Rail.setLayout(rail);
};

export default Rail;
