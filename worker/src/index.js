const ALLOWED_ORIGINS = ["https://dementional.github.io"];
const LOCAL_ORIGIN_PATTERN = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 10;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{10}$/;
const CODE_STRIP_PATTERN = /[\s-]/g;

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const CONTROL_PATTERN = /[\u0000-\u0008\u000B-\u001F\u007F]/g;
const BLANK_LINES_PATTERN = /\n{3,}/g;
const ID_PATTERN = /^\d{1,12}$/;

const MAX_BODY_LENGTH = 4096;
const MAX_TEXT_LENGTH = 300;
const MAX_NOTE_LENGTH = 60;
const MAX_LOGIN_LENGTH = 200;
const MIN_RATING = 1;
const MAX_RATING = 5;
const MAX_LISTED = 50;

const ROBLOX_USERS_URL = "https://users.roblox.com/v1/usernames/users";
const ROBLOX_HEADSHOTS_URL = "https://thumbnails.roblox.com/v1/users/avatar-headshot";

class ApiError extends Error {
	constructor(status, key) {
		super(key);
		this.status = status;
		this.key = key;
	}
}

const Http = {};

Http.getCorsHeaders = function (request) {
	const origin = request.headers.get("Origin") ?? "";
	const isAllowed = ALLOWED_ORIGINS.includes(origin) || LOCAL_ORIGIN_PATTERN.test(origin);
	const headers = {
		"Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type, Authorization",
		"Access-Control-Max-Age": "86400",
		"Vary": "Origin"
	};

	if (isAllowed) headers["Access-Control-Allow-Origin"] = origin;

	return headers;
};

Http.getJsonResponse = function (request, status, body, extraHeaders) {
	const headers = { ...Http.getCorsHeaders(request), "Content-Type": "application/json", ...extraHeaders };
	const response = new Response(JSON.stringify(body), { status, headers });

	return response;
};

Http.getBody = async function (request) {
	const text = await request.text();
	if (text.length > MAX_BODY_LENGTH) throw new ApiError(413, "too-large");

	let body = null;

	try {
		body = JSON.parse(text);
	} catch {
		throw new ApiError(400, "bad-request");
	}

	const isObject = body !== null && typeof body === "object" && !Array.isArray(body);
	if (!(isObject)) throw new ApiError(400, "bad-request");

	return body;
};

const Validation = {};

Validation.getCode = function (value) {
	if (typeof value !== "string") throw new ApiError(400, "invalid-code");

	const code = value.toUpperCase().replace(CODE_STRIP_PATTERN, "");
	if (!(CODE_PATTERN.test(code))) throw new ApiError(400, "invalid-code");

	return code;
};

Validation.getUsername = function (value) {
	if (typeof value !== "string") throw new ApiError(400, "unknown-user");

	const username = value.trim().replace(/^@/, "");
	if (!(USERNAME_PATTERN.test(username))) throw new ApiError(400, "unknown-user");

	return username;
};

Validation.getRating = function (value) {
	const isRating = Number.isInteger(value) && value >= MIN_RATING && value <= MAX_RATING;
	if (!(isRating)) throw new ApiError(400, "bad-rating");

	return value;
};

Validation.getText = function (value, maxLength, errorKey) {
	if (typeof value !== "string") throw new ApiError(400, errorKey);

	const text = value.replace(/\r\n?/g, "\n").replace(CONTROL_PATTERN, "").replace(BLANK_LINES_PATTERN, "\n\n").trim();
	const isValid = text.length > 0 && [...text].length <= maxLength;
	if (!(isValid)) throw new ApiError(400, errorKey);

	return text;
};

Validation.getId = function (value) {
	if (!(ID_PATTERN.test(value ?? ""))) throw new ApiError(404, "not-found");

	const id = Number(value);

	return id;
};

const Auth = {};

Auth.isAdmin = function (request, env) {
	const header = request.headers.get("Authorization") ?? "";
	const token = header.startsWith("Bearer ") ? header.slice(7) : "";
	const isAdmin = Auth.isToken(token, env);

	return isAdmin;
};

Auth.isToken = function (token, env) {
	const encoder = new TextEncoder();
	const given = encoder.encode(token);
	const expected = encoder.encode(env.ADMIN_TOKEN ?? "");
	const isComparable = expected.byteLength > 0 && given.byteLength === expected.byteLength;
	if (!(isComparable)) return false;

	const isToken = crypto.subtle.timingSafeEqual(given, expected);

	return isToken;
};

const Roblox = {};

Roblox.getUser = async function (username) {
	let response = null;

	try {
		response = await fetch(ROBLOX_USERS_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
		});
	} catch {
		throw new ApiError(502, "roblox-down");
	}

	if (!(response.ok)) throw new ApiError(502, "roblox-down");

	const result = await response.json();
	const user = result.data?.[0] ?? null;
	if (!(user)) throw new ApiError(400, "unknown-user");

	return user;
};

Roblox.getHeadshots = async function (userIds) {
	const headshots = new Map();
	if (userIds.length === 0) return headshots;

	const url = `${ROBLOX_HEADSHOTS_URL}?userIds=${userIds.join(",")}&size=150x150&format=Png&isCircular=false`;

	try {
		const response = await fetch(url);
		if (!(response.ok)) return headshots;

		const result = await response.json();

		for (const thumbnail of result.data ?? []) {
			if (thumbnail.state !== "Completed") continue;
			headshots.set(thumbnail.targetId, thumbnail.imageUrl);
		}
	} catch {
		return headshots;
	}

	return headshots;
};

const Codes = {};

Codes.create = function () {
	const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
	const code = [...bytes].map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");

	return code;
};

const Routes = {};

Routes.listVouches = async function (request, env) {
	const { results } = await env.DB.prepare(
		"SELECT user_id, username, display_name, rating, text, created_at FROM vouches WHERE is_approved = 1 ORDER BY created_at DESC LIMIT ?"
	).bind(MAX_LISTED).all();

	const userIds = [...new Set(results.map((row) => row.user_id))];
	const headshots = await Roblox.getHeadshots(userIds);

	const vouches = results.map((row) => ({
		username: row.username,
		displayName: row.display_name,
		headshot: headshots.get(row.user_id) ?? null,
		rating: row.rating,
		text: row.text,
		createdAt: row.created_at
	}));

	const response = Http.getJsonResponse(request, 200, { vouches }, { "Cache-Control": "public, max-age=300" });

	return response;
};

Routes.submitVouch = async function (request, env) {
	const body = await Http.getBody(request);
	const code = Validation.getCode(body.code);
	const username = Validation.getUsername(body.username);
	const rating = Validation.getRating(body.rating);
	const text = Validation.getText(body.text, MAX_TEXT_LENGTH, "bad-text");

	const codeRow = await env.DB.prepare("SELECT used_at FROM codes WHERE code = ?").bind(code).first();
	const isOpen = codeRow !== null && codeRow.used_at === null;
	if (!(isOpen)) throw new ApiError(400, "invalid-code");

	const user = await Roblox.getUser(username);
	const now = Date.now();

	const claim = await env.DB.prepare("UPDATE codes SET used_at = ? WHERE code = ? AND used_at IS NULL").bind(now, code).run();
	if (claim.meta.changes !== 1) throw new ApiError(400, "invalid-code");

	await env.DB.prepare(
		"INSERT INTO vouches (code, user_id, username, display_name, rating, text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
	).bind(code, user.id, user.name, user.displayName, rating, text, now).run();

	const response = Http.getJsonResponse(request, 201, { isSent: true });

	return response;
};

Routes.login = async function (request, env) {
	const body = await Http.getBody(request);
	const value = body.code;
	const isString = typeof value === "string" && value.length <= MAX_LOGIN_LENGTH;
	if (!(isString)) throw new ApiError(400, "invalid-code");

	const isAdmin = Auth.isToken(value.trim(), env);

	if (isAdmin) {
		const adminResponse = Http.getJsonResponse(request, 200, { role: "admin" });
		return adminResponse;
	}

	const code = Validation.getCode(value);
	const codeRow = await env.DB.prepare("SELECT used_at FROM codes WHERE code = ?").bind(code).first();
	const isOpen = codeRow !== null && codeRow.used_at === null;
	if (!(isOpen)) throw new ApiError(400, "invalid-code");

	const response = Http.getJsonResponse(request, 200, { role: "client", code });

	return response;
};

Routes.listAllVouches = async function (request, env) {
	const { results } = await env.DB.prepare(
		"SELECT id, code, user_id, username, display_name, rating, text, is_approved, created_at FROM vouches ORDER BY created_at DESC"
	).all();

	const userIds = [...new Set(results.map((row) => row.user_id))];
	const headshots = await Roblox.getHeadshots(userIds);

	const vouches = results.map((row) => ({
		id: row.id,
		code: row.code,
		username: row.username,
		displayName: row.display_name,
		headshot: headshots.get(row.user_id) ?? null,
		rating: row.rating,
		text: row.text,
		isApproved: row.is_approved === 1,
		createdAt: row.created_at
	}));

	const response = Http.getJsonResponse(request, 200, { vouches });

	return response;
};

Routes.approveVouch = async function (request, env, id) {
	const result = await env.DB.prepare("UPDATE vouches SET is_approved = 1 WHERE id = ?").bind(id).run();
	if (result.meta.changes !== 1) throw new ApiError(404, "not-found");

	const response = Http.getJsonResponse(request, 200, { isApproved: true });

	return response;
};

Routes.deleteVouch = async function (request, env, id) {
	const result = await env.DB.prepare("DELETE FROM vouches WHERE id = ?").bind(id).run();
	if (result.meta.changes !== 1) throw new ApiError(404, "not-found");

	const response = Http.getJsonResponse(request, 200, { isDeleted: true });

	return response;
};

Routes.listCodes = async function (request, env) {
	const { results } = await env.DB.prepare("SELECT code, note, created_at, used_at FROM codes ORDER BY created_at DESC").all();

	const codes = results.map((row) => ({
		code: row.code,
		note: row.note,
		createdAt: row.created_at,
		usedAt: row.used_at
	}));

	const response = Http.getJsonResponse(request, 200, { codes });

	return response;
};

Routes.createCode = async function (request, env) {
	const body = await Http.getBody(request);
	const note = body.note === undefined || body.note === "" ? "" : Validation.getText(body.note, MAX_NOTE_LENGTH, "bad-note");
	const code = Codes.create();
	const now = Date.now();

	await env.DB.prepare("INSERT INTO codes (code, note, created_at) VALUES (?, ?, ?)").bind(code, note, now).run();

	const response = Http.getJsonResponse(request, 201, { code, note, createdAt: now, usedAt: null });

	return response;
};

Routes.deleteCode = async function (request, env, value) {
	const code = Validation.getCode(value);
	const result = await env.DB.prepare("DELETE FROM codes WHERE code = ? AND used_at IS NULL").bind(code).run();
	if (result.meta.changes !== 1) throw new ApiError(404, "not-found");

	const response = Http.getJsonResponse(request, 200, { isDeleted: true });

	return response;
};

Routes.handle = async function (request, env) {
	const method = request.method;
	const parts = new URL(request.url).pathname.split("/").filter(Boolean);
	const route = `${method} /${parts.map((part, index) => index >= 2 ? ":" : part).join("/")}`;

	if (route === "GET /vouches") return Routes.listVouches(request, env);
	if (route === "POST /vouches") return Routes.submitVouch(request, env);
	if (route === "POST /login") return Routes.login(request, env);

	const isAdminRoute = parts[0] === "admin";
	if (!(isAdminRoute)) throw new ApiError(404, "not-found");
	if (!(Auth.isAdmin(request, env))) throw new ApiError(401, "unauthorized");

	if (route === "GET /admin/vouches") return Routes.listAllVouches(request, env);
	if (route === "POST /admin/vouches/:/:" && parts[3] === "approve") return Routes.approveVouch(request, env, Validation.getId(parts[2]));
	if (route === "DELETE /admin/vouches/:") return Routes.deleteVouch(request, env, Validation.getId(parts[2]));
	if (route === "GET /admin/codes") return Routes.listCodes(request, env);
	if (route === "POST /admin/codes") return Routes.createCode(request, env);
	if (route === "DELETE /admin/codes/:") return Routes.deleteCode(request, env, parts[2]);

	throw new ApiError(404, "not-found");
};

export default {
	async fetch(request, env) {
		if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: Http.getCorsHeaders(request) });

		try {
			const response = await Routes.handle(request, env);

			return response;
		} catch (error) {
			const isApiError = error instanceof ApiError;
			if (!(isApiError)) console.error(error);

			const status = isApiError ? error.status : 500;
			const key = isApiError ? error.key : "server-error";
			const response = Http.getJsonResponse(request, status, { error: key });

			return response;
		}
	}
};
