const STORAGE_KEY = "view";
const DEFAULT_VIEW = "portfolio";

const root = document.documentElement;

const View = {};

View.getCurrent = function () {
	const view = root.dataset.view ?? DEFAULT_VIEW;

	return view;
};

View.setStored = function (name) {
	try {
		if (name === DEFAULT_VIEW) sessionStorage.removeItem(STORAGE_KEY);
		else sessionStorage.setItem(STORAGE_KEY, name);
	} catch {}
};

View.show = function (name) {
	if (name === DEFAULT_VIEW) delete root.dataset.view;
	else root.dataset.view = name;

	View.setStored(name);
	window.scrollTo(0, 0);
};

export default View;
