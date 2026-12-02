import Site from "../Configs/Site.js";

const Api = {};

Api.request = async function (path, options) {
	const method = options?.method ?? "GET";
	const body = options?.body;
	const token = options?.token;
	const headers = {};

	if (body !== undefined) headers["Content-Type"] = "application/json";
	if (token) headers.Authorization = `Bearer ${token}`;

	let response = null;

	try {
		response = await fetch(`${Site.vouches.apiUrl}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
	} catch {
		throw new Error("network");
	}

	const result = await response.json().catch(() => ({}));
	if (!(response.ok)) throw new Error(result.error ?? "server-error");

	return result;
};

export default Api;
