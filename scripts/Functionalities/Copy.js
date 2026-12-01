import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const RESET_TIME = 1400;

const Copy = {};

Copy.setLabel = function (button, text, isPopped) {
	button.textContent = text;
	button.classList.toggle("is-popped", isPopped);
};

Copy.setScrollbarSize = function (frame, pre) {
	const style = getComputedStyle(pre);
	const borders = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
	const verticalBorders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
	const scrollbarSize = Math.max(pre.offsetWidth - pre.clientWidth - borders, 0);
	const scrollbarHeight = Math.max(pre.offsetHeight - pre.clientHeight - verticalBorders, 0);

	frame.style.setProperty("--scrollbar-size", `${scrollbarSize}px`);
	frame.style.setProperty("--scrollbar-height", `${scrollbarHeight}px`);
};

Copy.onClick = function (button, pre) {
	const scripting = Site.scripting;

	clearTimeout(Number(button.dataset.timer));

	navigator.clipboard.writeText(pre.querySelector("code").textContent)
		.then(() => Copy.setLabel(button, scripting.copiedText, true))
		.catch(() => Copy.setLabel(button, scripting.copyFailText, true))
		.finally(() => {
			const timer = setTimeout(() => Copy.setLabel(button, scripting.copyText, false), RESET_TIME);
			button.dataset.timer = String(timer);
		});
};

Copy.init = function () {
	for (const pre of document.querySelectorAll(".panel .code")) {
		const frame = Dom.create("div", "code-frame");
		const button = Dom.create("button", "copy-button", Site.scripting.copyText);

		button.type = "button";
		button.setAttribute("aria-live", "polite");
		button.addEventListener("click", () => Copy.onClick(button, pre));

		pre.replaceWith(frame);
		frame.append(pre, button);

		new ResizeObserver(() => Copy.setScrollbarSize(frame, pre)).observe(pre);
	}
};

export default Copy;
