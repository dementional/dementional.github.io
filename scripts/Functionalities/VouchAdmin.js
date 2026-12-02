import VouchPage from "../Configs/VouchPage.js";
import Dom from "../Utility/Dom.js";
import Api from "../Utility/Api.js";
import Vouches from "./Vouches.js";
import View from "./View.js";

const STORAGE_KEY = "vouch-admin-token";
const COPIED_DURATION = 1500;
const POLL_INTERVAL = 15000;
const ENTER_STEP = 70;
const MOVE_DURATION = 350;
const MOVE_EASING = "cubic-bezier(0.2, 0.7, 0.3, 1)";
const ENTERING_CLASS = "is-entering";
const LEAVING_CLASS = "is-leaving";

const state = { token: "", isFirstRender: true, isBusy: false, renderId: 0, snapshot: "", keys: new Set() };

const VouchAdmin = {};

VouchAdmin.getStoredToken = function () {
	let token = "";

	try {
		token = localStorage.getItem(STORAGE_KEY) ?? "";
	} catch {}

	return token;
};

VouchAdmin.setStoredToken = function (token) {
	try {
		if (token) localStorage.setItem(STORAGE_KEY, token);
		else localStorage.removeItem(STORAGE_KEY);
	} catch {}
};

VouchAdmin.getCodeLink = function (code) {
	const link = new URL(`./?code=${code}`, window.location.href).href;

	return link;
};

VouchAdmin.getPositions = function (root) {
	const positions = new Map();
	for (const element of root.querySelectorAll("[data-key]")) positions.set(element.dataset.key, element.getBoundingClientRect());

	return positions;
};

VouchAdmin.createKeyed = function (tagName, className, text, key) {
	const element = Dom.create(tagName, className, text);
	element.dataset.key = key;

	return element;
};

VouchAdmin.createButton = function (text, isQuiet, onClick) {
	const button = Dom.create("button", isQuiet ? "pill pill-small pill-quiet" : "pill pill-small", text);

	button.type = "button";
	button.addEventListener("click", onClick);

	return button;
};

VouchAdmin.createSection = function (key, titleText, items) {
	const copy = VouchPage.admin;
	const section = Dom.create("section", "admin-section");
	const list = Dom.create("div", "admin-list");

	section.append(VouchAdmin.createKeyed("h2", "sub-title", titleText, `heading-${key}`));

	if (items.length === 0) list.append(VouchAdmin.createKeyed("p", "admin-meta", copy.emptyText, `empty-${key}`));
	for (const item of items) list.append(item);

	section.append(list);

	return section;
};

VouchAdmin.request = async function (path, method, body) {
	const result = await Api.request(path, { method, body, token: state.token });

	return result;
};

VouchAdmin.runAction = async function (options) {
	if (state.isBusy) return;

	state.isBusy = true;
	const leaving = options.leaving ? Dom.animate(options.leaving, LEAVING_CLASS) : null;

	try {
		await VouchAdmin.request(options.path, options.method, options.body);
	} catch {
		window.alert(VouchPage.admin.failText);
	}

	await leaving;
	state.isBusy = false;
	await VouchAdmin.render(true);
};

VouchAdmin.createVouchCard = function (vouchInfo) {
	const copy = VouchPage.admin;
	const card = Vouches.createCard(vouchInfo);
	const actions = Dom.create("div", "admin-actions");
	const vouchPath = `/admin/vouches/${vouchInfo.id}`;

	card.dataset.key = `vouch-${vouchInfo.id}`;

	if (!(vouchInfo.isApproved)) {
		actions.append(VouchAdmin.createButton(copy.approveText, false, () => VouchAdmin.runAction({ path: `${vouchPath}/approve`, method: "POST" })));
	}

	actions.append(VouchAdmin.createButton(copy.deleteText, true, () => VouchAdmin.runAction({ path: vouchPath, method: "DELETE", leaving: card })));
	card.append(Dom.create("p", "admin-meta", vouchInfo.code), actions);

	return card;
};

VouchAdmin.createCodeRow = function (codeInfo) {
	const copy = VouchPage.admin;
	const row = Dom.create("div", "card admin-row");
	const details = Dom.create("div");
	const actions = Dom.create("div", "admin-actions");
	const isUsed = codeInfo.usedAt !== null;
	const statusText = isUsed ? copy.usedText : copy.openText;
	const metaText = codeInfo.note ? `${codeInfo.note} · ${statusText}` : statusText;

	row.dataset.key = `code-${codeInfo.code}`;
	details.append(Dom.create("p", "admin-code", codeInfo.code), Dom.create("p", "admin-meta", metaText));
	row.append(details, actions);
	if (isUsed) return row;

	const copyButton = VouchAdmin.createButton(copy.copyLinkText, false, async () => {
		try {
			await navigator.clipboard.writeText(VouchAdmin.getCodeLink(codeInfo.code));
			copyButton.textContent = copy.copiedText;
		} catch {
			copyButton.textContent = copy.failText;
		}

		setTimeout(() => copyButton.textContent = copy.copyLinkText, COPIED_DURATION);
	});

	actions.append(copyButton, VouchAdmin.createButton(copy.deleteText, true, () => VouchAdmin.runAction({
		path: `/admin/codes/${codeInfo.code}`,
		method: "DELETE",
		leaving: row
	})));

	return row;
};

VouchAdmin.createCodeForm = function () {
	const copy = VouchPage.admin;
	const form = Dom.create("form", "admin-create");
	const field = Dom.create("label", "field");
	const input = Dom.create("input", "input");
	const button = Dom.create("button", "pill pill-small", copy.createText);

	form.dataset.key = "code-form";
	input.maxLength = 60;
	input.autocomplete = "off";
	button.type = "submit";

	field.append(Dom.create("span", "field-label", copy.noteLabel), input);
	form.append(field, button);

	form.addEventListener("submit", (event) => {
		event.preventDefault();

		const note = input.value.trim();
		input.value = "";
		VouchAdmin.runAction({ path: "/admin/codes", method: "POST", body: { note } });
	});

	return form;
};

VouchAdmin.open = function (token) {
	state.token = token;
	state.snapshot = "";
	state.isFirstRender = true;
	state.keys = new Set();
	document.getElementById("admin").replaceChildren();
	VouchAdmin.setStoredToken(token);
	View.show("admin");
	VouchAdmin.render(true);
};

VouchAdmin.leave = function () {
	state.renderId++;
	View.show("portfolio");
};

VouchAdmin.logOut = function () {
	state.token = "";
	VouchAdmin.setStoredToken("");
	VouchAdmin.leave();
};

VouchAdmin.playMoves = function (root, positions) {
	if (Dom.isReducedMotion()) return;

	for (const element of root.querySelectorAll("[data-key]")) {
		const before = positions.get(element.dataset.key);
		if (!(before)) continue;

		const after = element.getBoundingClientRect();
		const deltaX = before.left - after.left;
		const deltaY = before.top - after.top;
		const isMoved = Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5;
		if (!(isMoved)) continue;

		element.animate([{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: "none" }], { duration: MOVE_DURATION, easing: MOVE_EASING });
	}
};

VouchAdmin.setChildren = function (root, children) {
	const positions = VouchAdmin.getPositions(root);
	const noteInput = root.querySelector(".admin-create input");
	const noteValue = noteInput ? noteInput.value : "";
	const isNoteFocused = noteInput !== null && document.activeElement === noteInput;

	root.replaceChildren(...children);

	const newNoteInput = root.querySelector(".admin-create input");

	if (newNoteInput) {
		newNoteInput.value = noteValue;
		if (isNoteFocused) newNoteInput.focus();
	}

	const keyedElements = [...root.querySelectorAll("[data-key]")];
	const keys = new Set(keyedElements.map((element) => element.dataset.key));

	if (state.isFirstRender) {
		children.forEach((child, index) => {
			child.style.setProperty("--enter-delay", `${index * ENTER_STEP}ms`);
			child.classList.add(ENTERING_CLASS);
		});
	} else {
		for (const element of keyedElements) {
			if (state.keys.has(element.dataset.key)) continue;
			element.classList.add(ENTERING_CLASS);
		}

		VouchAdmin.playMoves(root, positions);
	}

	state.keys = keys;
	state.isFirstRender = false;
};

VouchAdmin.render = async function (isForced) {
	const copy = VouchPage.admin;
	const root = document.getElementById("admin");
	const title = VouchAdmin.createKeyed("h1", "form-title", copy.title, "title");
	const renderId = ++state.renderId;

	if (!(state.token)) {
		VouchAdmin.leave();
		return;
	}

	let vouchResult = null;
	let codeResult = null;

	try {
		[vouchResult, codeResult] = await Promise.all([VouchAdmin.request("/admin/vouches"), VouchAdmin.request("/admin/codes")]);
	} catch (error) {
		if (renderId !== state.renderId) return;

		const isWrong = error.message === "unauthorized";

		if (isWrong) {
			VouchAdmin.logOut();
			return;
		}

		if (!(isForced)) return;

		state.snapshot = "";
		VouchAdmin.setChildren(root, [title, Dom.create("p", "form-intro", copy.failText)]);
		return;
	}

	if (renderId !== state.renderId) return;

	const snapshot = JSON.stringify([vouchResult, codeResult]);
	const isUnchanged = snapshot === state.snapshot;
	if (isUnchanged && !(isForced)) return;

	state.snapshot = snapshot;

	const vouchInfos = vouchResult.vouches ?? [];
	const pending = vouchInfos.filter((vouchInfo) => !(vouchInfo.isApproved)).map(VouchAdmin.createVouchCard);
	const approved = vouchInfos.filter((vouchInfo) => vouchInfo.isApproved).map(VouchAdmin.createVouchCard);
	const codes = (codeResult.codes ?? []).map(VouchAdmin.createCodeRow);
	const codesSection = VouchAdmin.createSection("codes", copy.codesTitle, codes);
	const logOutButton = VouchAdmin.createButton(copy.logOutText, true, VouchAdmin.logOut);

	const backLink = VouchAdmin.createKeyed("a", "text-link", copy.backText, "back");

	backLink.href = "./";
	backLink.addEventListener("click", (event) => {
		event.preventDefault();
		VouchAdmin.leave();
	});

	logOutButton.dataset.key = "log-out";
	codesSection.insertBefore(VouchAdmin.createCodeForm(), codesSection.lastElementChild);

	VouchAdmin.setChildren(root, [
		backLink,
		title,
		logOutButton,
		VouchAdmin.createSection("pending", copy.pendingTitle, pending),
		VouchAdmin.createSection("approved", copy.approvedTitle, approved),
		codesSection
	]);
};

VouchAdmin.onPoll = function () {
	const canPoll = state.token && View.getCurrent() === "admin" && !(state.isBusy) && !(document.hidden);
	if (!(canPoll)) return;

	VouchAdmin.render(false);
};

VouchAdmin.init = function () {
	state.token = VouchAdmin.getStoredToken();
	if (View.getCurrent() === "admin") VouchAdmin.render(true);

	setInterval(VouchAdmin.onPoll, POLL_INTERVAL);
	document.addEventListener("visibilitychange", VouchAdmin.onPoll);
};

export default VouchAdmin;
