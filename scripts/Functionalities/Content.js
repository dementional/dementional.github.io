import Site from "../Configs/Site.js";
import Dom from "../Utility/Dom.js";

const Content = {};

Content.init = function () {
	const scripting = Site.scripting;
	const projects = Site.projects;
	const interfaceInfo = Site.interface;
	const prices = Site.prices;

	document.getElementById("facts").textContent = Site.facts;
	document.getElementById("footer-text").textContent = Site.footer;

	const greeting = Dom.createMarked("h1", "greeting", Site.greeting.text);
	greeting.id = "greeting";
	greeting.append(" ", Dom.create("span", "face", Site.greeting.face));
	document.getElementById("greeting").replaceWith(greeting);

	document.getElementById("hero-icon").append(Dom.create("span", `icon icon-${Site.heroIcon}`));

	const intro = document.getElementById("intro");
	for (const line of Site.intro) intro.append(Dom.createMarked("p", null, line));

	const contacts = document.getElementById("contacts");
	for (const contactInfo of Site.contacts) {
		const className = contactInfo.isPrimary ? "pill" : "pill pill-quiet";
		const item = Dom.create("li");

		item.append(Dom.createIconLink(className, contactInfo.name, contactInfo.url, contactInfo.icon));
		contacts.append(item);
	}

	document.getElementById("x-title").textContent = scripting.title;
	document.getElementById("samples-title").textContent = scripting.samplesTitle;
	document.getElementById("samples-media").append(Dom.createMedia(scripting.samplesMedia));

	const showcases = document.getElementById("showcases");
	const showcaseTemplate = document.getElementById("showcase-template");

	scripting.openSourceProjects.forEach((openSourceInfo, index) => {
		const prefix = `opensource-${index}`;
		const showcase = showcaseTemplate.content.firstElementChild.cloneNode(true);
		const title = showcase.querySelector(".showcase-title");
		const logo = Dom.create("img", "showcase-logo");
		const tabList = showcase.querySelector(".tabs");
		const links = showcase.querySelector(".showcase-links");
		const linkInfos = openSourceInfo.links ?? [];

		logo.src = openSourceInfo.logo;
		logo.alt = openSourceInfo.title;
		title.id = `${prefix}-title`;
		title.append(logo);

		showcase.setAttribute("aria-labelledby", title.id);
		showcase.dataset.link = Dom.getSlug(openSourceInfo.title);
		showcase.querySelector(".tag").textContent = openSourceInfo.tag;
		showcase.querySelector(".showcase-text").textContent = openSourceInfo.text;
		showcase.querySelector(".showcase-panels").id = `${prefix}-panels`;

		tabList.id = `${prefix}-tabs`;
		tabList.setAttribute("aria-label", openSourceInfo.title);

		if (linkInfos.length === 0) links.remove();

		for (const linkInfo of linkInfos) {
			const className = linkInfo.isPrimary ? "pill" : "pill pill-quiet";
			const item = Dom.create("li");

			item.append(Dom.createIconLink(className, linkInfo.text, linkInfo.url, linkInfo.icon));
			links.append(item);
		}

		showcases.append(showcase);
	});

	document.getElementById("y-title").textContent = projects.title;
	document.getElementById("other-title").textContent = projects.otherTitle;

	const projectList = document.getElementById("projects");

	for (const projectInfo of projects.list) {
		const project = Dom.create("article", projectInfo.isLead ? "card project project-lead" : "card project");
		const text = Dom.create("div", "project-text");

		project.dataset.link = Dom.getSlug(projectInfo.name);
		if (projectInfo.stat) text.append(Dom.create("span", "tag", projectInfo.stat));
		text.append(Dom.create("h3", null, projectInfo.name));
		if (projectInfo.text) text.append(Dom.createLinkedText("p", null, projectInfo.text, projectInfo.linkText, projectInfo.url));

		const media = projectInfo.gallery ? Dom.createGallery(projectInfo.gallery, "project-gallery") : Dom.createMedia(projectInfo.media);

		project.append(media, text);
		projectList.append(project);
	}

	const other = document.getElementById("other");
	for (const otherInfo of projects.other) {
		const item = Dom.create("article", "card project");
		const text = Dom.create("div", "project-text");
		const title = Dom.create("h3", null, otherInfo.name);

		item.dataset.link = Dom.getSlug(otherInfo.name);
		if (otherInfo.isWinner) title.append(" ", Dom.create("span", "tag tag-inline", projects.winnerText));

		text.append(title, Dom.createLinkedText("p", null, otherInfo.text, otherInfo.linkText, otherInfo.url));

		item.append(Dom.createMedia(otherInfo.media), text);
		other.append(item);
	}

	document.getElementById("z-title").textContent = interfaceInfo.title;
	document.getElementById("icons-title").textContent = interfaceInfo.iconsTitle;
	document.getElementById("interface-title").textContent = interfaceInfo.interfaceTitle;

	const galleries = [
		[document.getElementById("icons"), interfaceInfo.icons],
		[document.getElementById("interface"), interfaceInfo.interface]
	];

	for (const [gallery, mediaInfos] of galleries) {
		for (const mediaInfo of mediaInfos) {
			const shapeClass = `shape-${mediaInfo.shape.toLowerCase()}`;
			gallery.append(Dom.createMedia(mediaInfo, shapeClass));
		}
	}

	document.getElementById("prices-title").textContent = prices.title;
	document.getElementById("price-note").textContent = prices.note;

	const priceLines = document.getElementById("price-lines");
	for (const line of prices.lines) priceLines.append(Dom.createMarked("li", null, line));

	const primaryContact = Site.contacts[0];
	const pricesContact = Dom.createIconLink("pill pill-big", prices.contactText, primaryContact.url, primaryContact.icon);
	document.getElementById("prices-contact").replaceWith(pricesContact);

	for (const sectionInfo of Site.sections) {
		const section = document.getElementById(sectionInfo.id);
		section.style.setProperty("--axis", sectionInfo.color);
		if (!(sectionInfo.axis)) continue;

		const title = section.querySelector(".section-title");
		const badge = Dom.create("span", "axis-badge", sectionInfo.axis);

		badge.setAttribute("aria-hidden", "true");
		title.prepend(badge);
	}
};

export default Content;
