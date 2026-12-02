import VouchPage from "../Configs/VouchPage.js";
import Dom from "../Utility/Dom.js";
import Api from "../Utility/Api.js";
import Stars from "../Utility/Stars.js";
import View from "./View.js";

const MAX_TEXT_LENGTH = 300;
const ENTER_STEP = 80;
const ENTERING_CLASS = "is-entering";
const LEAVING_CLASS = "is-leaving";
const FLASH_CLASS = "is-flashing";
const ENTERING_IDS = ["back-link", "form-title", "form-intro", "vouch-form"];
const CODE_STORAGE_KEY = "vouch-code";

const state = { rating: 0, isSending: false };

const VouchForm = {};

VouchForm.getErrorText = function (key) {
	const errors = VouchPage.errors;
	const errorText = errors[key] ?? errors.default;

	return errorText;
};

VouchForm.setStatus = function (text, isError) {
	const status = document.getElementById("form-status");

	status.textContent = text;
	status.classList.toggle("is-error", isError);
	if (text) Dom.restartAnimation(status, FLASH_CLASS);
};

VouchForm.setEntering = function () {
	ENTERING_IDS.forEach((id, index) => {
		const element = document.getElementById(id);

		element.style.setProperty("--enter-delay", `${index * ENTER_STEP}ms`);
		Dom.restartAnimation(element, ENTERING_CLASS);
	});
};

VouchForm.getStoredCode = function () {
	let code = "";

	try {
		code = sessionStorage.getItem(CODE_STORAGE_KEY) ?? "";
	} catch {}

	return code;
};

VouchForm.setStoredCode = function (code) {
	try {
		if (code) sessionStorage.setItem(CODE_STORAGE_KEY, code);
		else sessionStorage.removeItem(CODE_STORAGE_KEY);
	} catch {}
};

VouchForm.takeLinkCode = function () {
	const code = new URLSearchParams(window.location.search).get("code") ?? "";
	if (code) window.history.replaceState(null, "", window.location.pathname);

	return code;
};

VouchForm.open = function (code) {
	const form = document.getElementById("vouch-form");
	const sent = document.getElementById("form-sent");

	form.reset();
	form.hidden = false;
	form.classList.remove(LEAVING_CLASS);
	sent.hidden = true;
	state.rating = 0;
	VouchForm.setStars(document.getElementById("rating-picker"), 0);
	VouchForm.setCount(form.elements.text);
	VouchForm.setStatus("", false);

	form.elements.code.value = code;
	VouchForm.setStoredCode(code);
	View.show("vouch");
	VouchForm.setEntering();
};

VouchForm.close = function (event) {
	event.preventDefault();
	VouchForm.setStoredCode("");
	View.show("portfolio");
};

VouchForm.setStars = function (picker, value) {
	const stars = picker.querySelectorAll(".rating-star");
	stars.forEach((star, index) => star.classList.toggle("is-filled", index < value));
};

VouchForm.setCount = function (textArea) {
	const count = [...textArea.value].length;
	document.getElementById("text-count").textContent = `${count}/${MAX_TEXT_LENGTH}`;
};

VouchForm.setSending = function (button, isSending) {
	const copy = VouchPage.form;

	state.isSending = isSending;
	button.disabled = isSending;
	button.textContent = isSending ? copy.sendingText : copy.sendText;
};

VouchForm.getMissingKey = function (fields) {
	if (!(fields.code)) return "invalid-code";
	if (!(fields.username)) return "unknown-user";
	if (fields.rating === 0) return "bad-rating";
	if (!(fields.text)) return "bad-text";

	return null;
};

VouchForm.createPicker = function (picker) {
	const copy = VouchPage.form;

	for (let rating = 1; rating <= Stars.maxRating; rating++) {
		const label = Dom.create("label", "rating-star");
		const input = Dom.create("input");
		const star = Dom.create("span", null, Stars.text);

		input.type = "radio";
		input.name = "rating";
		input.value = String(rating);
		input.setAttribute("aria-label", copy.ratingText.replace("{rating}", rating));
		star.setAttribute("aria-hidden", "true");

		input.addEventListener("change", () => {
			state.rating = rating;
			VouchForm.setStars(picker, rating);
		});

		label.addEventListener("pointerenter", () => VouchForm.setStars(picker, rating));
		label.append(input, star);
		picker.append(label);
	}

	picker.addEventListener("pointerleave", () => VouchForm.setStars(picker, state.rating));
};

VouchForm.onSubmit = async function (form, button, event) {
	event.preventDefault();
	if (state.isSending) return;

	const fields = {
		code: form.elements.code.value.trim(),
		username: form.elements.username.value.trim(),
		rating: state.rating,
		text: form.elements.text.value.trim()
	};

	const missingKey = VouchForm.getMissingKey(fields);

	if (missingKey) {
		VouchForm.setStatus(VouchForm.getErrorText(missingKey), true);
		return;
	}

	VouchForm.setStatus("", false);
	VouchForm.setSending(button, true);

	try {
		await Api.request("/vouches", { method: "POST", body: fields });
	} catch (error) {
		VouchForm.setStatus(VouchForm.getErrorText(error.message), true);
		VouchForm.setSending(button, false);
		return;
	}

	const sent = document.getElementById("form-sent");

	await Dom.animate(form, LEAVING_CLASS);

	VouchForm.setStoredCode("");
	View.setStored("portfolio");
	form.hidden = true;
	sent.hidden = false;
	sent.classList.add(ENTERING_CLASS);
};

VouchForm.init = function () {
	const copy = VouchPage.form;
	const form = document.getElementById("vouch-form");
	const button = document.getElementById("send-button");
	const textArea = document.getElementById("text");
	const picker = document.getElementById("rating-picker");
	const linkCode = VouchForm.takeLinkCode();

	const title = Dom.createMarked("h1", "form-title", copy.title);
	title.id = "form-title";
	document.getElementById("form-title").replaceWith(title);

	document.getElementById("back-link").textContent = copy.backText;
	document.getElementById("form-intro").textContent = copy.intro;
	document.getElementById("code-label").textContent = copy.codeLabel;
	document.getElementById("username-label").textContent = copy.usernameLabel;
	document.getElementById("rating-label").textContent = copy.ratingLabel;
	document.getElementById("text-label").textContent = copy.textLabel;
	document.getElementById("sent-title").textContent = copy.sentTitle;
	document.getElementById("sent-text").textContent = copy.sentText;

	VouchForm.createPicker(picker);
	VouchForm.setSending(button, false);
	VouchForm.setCount(textArea);

	if (linkCode) VouchForm.open(linkCode);
	else if (View.getCurrent() === "vouch") VouchForm.open(VouchForm.getStoredCode());

	textArea.addEventListener("input", () => VouchForm.setCount(textArea));
	document.getElementById("back-link").addEventListener("click", (event) => VouchForm.close(event));
	form.addEventListener("submit", (event) => VouchForm.onSubmit(form, button, event));
};

export default VouchForm;
