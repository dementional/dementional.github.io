import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";
import Api from "../Utility/Api.js";
import Stars from "../Utility/Stars.js";
import Reveal from "./Reveal.js";

const Vouches = {};

Vouches.createAvatar = function (headshot) {
	if (!(headshot)) return Dom.create("span", "vouch-avatar");

	const avatar = Dom.create("img", "vouch-avatar");
	avatar.src = headshot;
	avatar.alt = "";
	avatar.loading = "lazy";
	avatar.referrerPolicy = "no-referrer";

	return avatar;
};

Vouches.createCard = function (vouchInfo) {
	const copy = Site.vouches;
	const card = Dom.create("article", "card vouch");
	const head = Dom.create("div", "vouch-head");
	const names = Dom.create("div", "vouch-names");
	const ratingLabel = copy.ratingText.replace("{rating}", vouchInfo.rating);

	names.append(Dom.create("h3", null, vouchInfo.displayName), Dom.create("p", "vouch-username", `@${vouchInfo.username}`));
	head.append(Vouches.createAvatar(vouchInfo.headshot), names);
	card.append(head, Stars.create(vouchInfo.rating, ratingLabel), Dom.create("p", "vouch-text", vouchInfo.text));

	return card;
};

Vouches.init = async function () {
	const copy = Site.vouches;
	const section = document.getElementById("vouches");
	const divider = document.getElementById("vouches-divider");
	const list = document.getElementById("vouch-list");

	document.getElementById("vouches-title").textContent = copy.title;
	if (!(copy.apiUrl)) return;

	let result = null;

	try {
		result = await Api.request("/vouches");
	} catch {
		return;
	}

	const vouchInfos = result.vouches ?? [];
	if (vouchInfos.length === 0) return;

	for (const vouchInfo of vouchInfos) list.append(Vouches.createCard(vouchInfo));

	section.hidden = false;
	divider.hidden = false;
	Reveal.observe(list.children);
};

export default Vouches;
