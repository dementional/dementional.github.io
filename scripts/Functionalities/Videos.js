const VISIBLE_RATIO = 0.25;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const Videos = {};

Videos.onVisibility = function (entry) {
	const video = entry.target;
	const isVisible = entry.isIntersecting;

	if (!(isVisible)) {
		video.pause();
		return;
	}

	if (reducedMotion.matches) return;

	video.play().catch(() => {});
};

Videos.init = function () {
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) Videos.onVisibility(entry);
	}, { threshold: VISIBLE_RATIO });

	for (const video of document.querySelectorAll("video.media")) observer.observe(video);
};

export default Videos;
