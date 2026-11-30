import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const COLLAPSED_CLASS = "is-collapsed";
const SHORT_CLASS = "is-short";
const COLLAPSED_HEIGHT = 288;

const Collapse = {};

Collapse.setCollapsed = function (frame, button, isCollapsed) {
	const scripting = Site.scripting;

	frame.classList.toggle(COLLAPSED_CLASS, isCollapsed);
	button.textContent = isCollapsed ? scripting.expandText : scripting.collapseText;
	button.setAttribute("aria-expanded", String(!isCollapsed));
};

Collapse.setShort = function (frame, pre) {
	const isShort = pre.scrollHeight <= COLLAPSED_HEIGHT;

	frame.classList.toggle(SHORT_CLASS, isShort);
};

Collapse.init = function () {
	for (const frame of document.querySelectorAll(".code-frame")) {
		const pre = frame.querySelector(".code");
		const button = Dom.create("button", "collapse-button");

		button.type = "button";
		button.addEventListener("click", () => {
			const isCollapsed = frame.classList.contains(COLLAPSED_CLASS);
			Collapse.setCollapsed(frame, button, !isCollapsed);

			if (isCollapsed) return;

			frame.scrollIntoView({ block: "nearest" });
		});

		frame.append(button);
		Collapse.setCollapsed(frame, button, true);

		new ResizeObserver(() => Collapse.setShort(frame, pre)).observe(pre);
	}
};

export default Collapse;
