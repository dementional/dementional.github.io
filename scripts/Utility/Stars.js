import Dom from "./Dom.js";

const MAX_RATING = 5;
const STAR_TEXT = "★";

const Stars = {};

Stars.create = function (rating, label) {
	const stars = Dom.create("span", "stars");

	stars.setAttribute("role", "img");
	stars.setAttribute("aria-label", label);

	for (let index = 1; index <= MAX_RATING; index++) {
		const className = index <= rating ? "star is-filled" : "star";
		const star = Dom.create("span", className, STAR_TEXT);

		star.setAttribute("aria-hidden", "true");
		stars.append(star);
	}

	return stars;
};

Stars.maxRating = MAX_RATING;
Stars.text = STAR_TEXT;

export default Stars;
