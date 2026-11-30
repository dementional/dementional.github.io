import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";
import Highlight from "../Utility/Highlight.js";

const Samples = {};

Samples.setSelected = function (tabs, selectedTab, shouldFocus) {
	for (const tab of tabs) {
		const isSelected = tab === selectedTab;
		const panel = document.getElementById(tab.getAttribute("aria-controls"));

		tab.setAttribute("aria-selected", String(isSelected));
		tab.tabIndex = isSelected ? 0 : -1;
		panel.hidden = !isSelected;
	}

	if (shouldFocus) selectedTab.focus();
};

Samples.setGroup = function (prefix, sampleInfos) {
	const tabList = document.getElementById(`${prefix}-tabs`);
	const panels = document.getElementById(`${prefix}-panels`);
	const tabs = [];

	sampleInfos.forEach((sampleInfo, index) => {
		const id = `${prefix}-${index}`;
		const tab = Dom.create("button", "tab", sampleInfo.name);
		const panel = Dom.create("div", "panel");
		const pre = Dom.create("pre", "code");
		const code = Dom.create("code");

		tab.id = `${id}-tab`;
		tab.type = "button";
		tab.setAttribute("role", "tab");
		tab.setAttribute("aria-controls", `${id}-panel`);

		panel.id = `${id}-panel`;
		panel.setAttribute("role", "tabpanel");
		panel.setAttribute("aria-labelledby", tab.id);

		pre.tabIndex = 0;
		pre.append(code);
		panel.append(Dom.create("p", "panel-note", sampleInfo.text), pre);

		tab.addEventListener("click", () => Samples.setSelected(tabs, tab, false));
		tab.addEventListener("keydown", (event) => Samples.onTabKeyDown(event, tabs, index));

		tabs.push(tab);
		tabList.append(tab);
		panels.append(panel);

		fetch(sampleInfo.source)
			.then((response) => response.text())
			.then((source) => {
				code.innerHTML = Highlight.getHtml(source.trimEnd());
			})
			.catch(() => {
				code.textContent = `Couldn't load ${sampleInfo.source}`;
			});
	});

	Samples.setSelected(tabs, tabs[0], false);
};

Samples.onTabKeyDown = function (event, tabs, index) {
	const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
	if (!(step)) return;

	event.preventDefault();

	const nextIndex = (index + step + tabs.length) % tabs.length;
	Samples.setSelected(tabs, tabs[nextIndex], true);
};

Samples.init = function () {
	Samples.setGroup("sample", Site.scripting.samples);
	Site.scripting.openSourceProjects.forEach((openSourceInfo, index) => {
		Samples.setGroup(`opensource-${index}`, openSourceInfo.samples);
	});
};

export default Samples;
