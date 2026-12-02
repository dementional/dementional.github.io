import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const STORAGE_KEY = "theme";
const BAR_COLOR_PROPERTY = "--page-bg";

const root = document.documentElement;

const Theme = {};

Theme.getCurrent = function () {
	const themeInfo = Site.themes.find((info) => info.name === root.dataset.theme) ?? Site.themes[0];

	return themeInfo;
};

Theme.getNext = function () {
	const themeInfos = Site.themes;
	const index = themeInfos.indexOf(Theme.getCurrent());
	const nextInfo = themeInfos[(index + 1) % themeInfos.length];

	return nextInfo;
};

Theme.getBarColor = function () {
	const barColor = getComputedStyle(root).getPropertyValue(BAR_COLOR_PROPERTY).trim();

	return barColor;
};

Theme.setTheme = function (button, themeInfo) {
	root.dataset.theme = themeInfo.name;
	button.setAttribute("aria-label", themeInfo.label);
	document.querySelector('meta[name="theme-color"]').content = Theme.getBarColor();
};

Theme.setSpinning = function (button) {
	if (Dom.isReducedMotion()) return;

	button.classList.remove("is-spinning");
	void button.getBoundingClientRect();
	button.classList.add("is-spinning");
};

Theme.onClick = function (button) {
	const nextInfo = Theme.getNext();
	Theme.setTheme(button, nextInfo);
	Theme.setSpinning(button);

	try {
		localStorage.setItem(STORAGE_KEY, nextInfo.name);
	} catch {}
};

Theme.init = function () {
	const button = document.getElementById("theme-toggle");

	Theme.setTheme(button, Theme.getCurrent());
	button.addEventListener("click", () => Theme.onClick(button));
	button.addEventListener("animationend", () => button.classList.remove("is-spinning"));
};

export default Theme;
