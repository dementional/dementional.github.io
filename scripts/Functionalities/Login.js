import Site from "../Configs/Site.js";
import Api from "../Utility/Api.js";
import Dom from "../Utility/Dom.js";
import VouchAdmin from "./VouchAdmin.js";
import VouchForm from "./VouchForm.js";

const CLOSING_CLASS = "is-closing";
const FLASH_CLASS = "is-flashing";

const state = { isSending: false, isClosing: false };

const Login = {};

Login.setStatus = function (text) {
	const status = document.getElementById("login-status");

	status.textContent = text;
	if (text) Dom.restartAnimation(status, FLASH_CLASS);
};

Login.close = async function (dialog) {
	if (state.isClosing) return;

	const card = document.getElementById("login-form");

	state.isClosing = true;
	dialog.classList.add(CLOSING_CLASS);
	await Dom.animate(card, CLOSING_CLASS);

	dialog.close();
	dialog.classList.remove(CLOSING_CLASS);
	card.classList.remove(CLOSING_CLASS);
	state.isClosing = false;
};

Login.setSending = function (button, isSending) {
	const copy = Site.login;

	state.isSending = isSending;
	button.disabled = isSending;
	button.textContent = isSending ? copy.sendingText : copy.sendText;
};

Login.getErrorText = function (key) {
	const copy = Site.login;
	const errorText = key === "invalid-code" ? copy.wrongText : copy.failText;

	return errorText;
};

Login.onSubmit = async function (input, button, event) {
	event.preventDefault();
	if (state.isSending) return;

	const code = input.value.trim();

	if (!(code)) {
		Login.setStatus(Site.login.wrongText);
		return;
	}

	Login.setStatus("");
	Login.setSending(button, true);

	let result = null;

	try {
		result = await Api.request("/login", { method: "POST", body: { code } });
	} catch (error) {
		Login.setStatus(Login.getErrorText(error.message));
		Login.setSending(button, false);
		return;
	}

	await Login.close(document.getElementById("login"));
	Login.setSending(button, false);

	if (result.role === "admin") {
		VouchAdmin.open(code);
		return;
	}

	VouchForm.open(result.code);
};

Login.onOpen = function (dialog, input) {
	const token = VouchAdmin.getStoredToken();

	if (token) {
		VouchAdmin.open(token);
		return;
	}

	Login.setStatus("");
	input.value = "";
	Dom.setRevealed(input, false);
	dialog.showModal();
	input.focus();
};

Login.init = function () {
	const copy = Site.login;
	const toggle = document.getElementById("login-toggle");
	const dialog = document.getElementById("login");
	const form = document.getElementById("login-form");
	const input = document.getElementById("login-code");
	const button = document.getElementById("login-button");

	if (!(Site.vouches.apiUrl)) return;

	toggle.hidden = false;
	toggle.setAttribute("aria-label", copy.buttonLabel);
	document.getElementById("login-title").textContent = copy.title;
	document.getElementById("login-label").textContent = copy.codeLabel;
	Dom.createSecret(input, copy.showText);
	Login.setSending(button, false);

	toggle.addEventListener("click", () => Login.onOpen(dialog, input));
	form.addEventListener("submit", (event) => Login.onSubmit(input, button, event));

	dialog.addEventListener("click", (event) => {
		const isOutside = event.target === dialog;
		if (!(isOutside)) return;

		Login.close(dialog);
	});

	dialog.addEventListener("cancel", (event) => {
		event.preventDefault();
		Login.close(dialog);
	});
};

export default Login;
