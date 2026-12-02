const Site = {
	name: "dementional",
	greeting: {
		text: "Hi, I'm {{dementional}}",
		face: ":)",
		wink: ";)"
	},

	intro: [
		"I've been making stuff on Roblox for 7 years, I started out messing with free models and now I make my own games from scratch",
		"I can script, build UI and draw a bit"
	],

	facts: "Self-taught developer | 🇷🇴 (Romania) | EET/EEST timezone",

	heroIcon: "leaf",

	lightbox: {
		closeText: "Close",
		previousText: "Previous picture",
		nextText: "Next picture",
		browseHintText: "to switch,",
		closeHintText: "to close"
	},

	contacts: [
		{ name: "Discord", icon: "discord", url: "https://discord.com/users/872750679238803568", isPrimary: true },
		{ name: "Email", icon: "email", url: "mailto:dimensionalrobloxyt@gmail.com", isPrimary: true },
		{ name: "Roblox", icon: "roblox", url: "https://www.roblox.com/users/1331779937/profile", isPrimary: false }
	],

	scripting: {
		title: "Scripting:",

		samplesTitle: "Code from what I'm making:",
		samplesMedia: { name: "Gameplay from what I'm making", source: "images/projects/current-project.mp4", poster: "images/projects/current-project-poster.jpg" },
		copyText: "Copy",
		expandText: "Show all",
		collapseText: "Show less",
		copiedText: "Copied!",
		copyFailText: "Couldn't copy that",

		samples: [
			{
				name: "Rate limiter",
				source: "samples/RateLimitService.luau",
				text: "Token bucket rate limiting for each player and action"
			},

			{
				name: "Purchases",
				source: "samples/ProductHandler.luau",
				text: "Handles Robux purchases, saves them before granting so nothing gets lost"
			},

			{
				name: "Rollback",
				source: "samples/ObjectReconciliationService.luau",
				text: "Predicts edits on the client and rolls them back if the server says no"
			}
		],

		openSourceProjects: [
			{
				title: "Placing Service",
				logo: "images/placing-service.png",
				tag: "Open source",
				text: "I couldn't find a placement system that did what I needed, so I made my own and open sourced it",
				links: [
					{ text: "DevForum post", icon: "devforum", url: "https://devforum.roblox.com/t/opensource-placing-system-placing-service/3822456", isPrimary: true },
					{ text: "GitHub", icon: "github", url: "https://github.com/dementional/PlacingService", isPrimary: false }
				],

				samples: [
					{
						name: "Surface snapping",
						source: "samples/PlacingTarget.luau",
						text: "Snaps the preview to whatever surface the mouse is on"
					},

					{
						name: "Validation",
						source: "samples/PlacingValidation.luau",
						text: "Checks if the object overlaps anything, then the server checks again before placing it"
					}
				]
			},

			{
				title: "Params Builder",
				logo: "images/params-builder.png",
				tag: "Open source",
				text: "A small wrapper for RaycastParams and OverlapParams that lets you change the filter lists while the game is running",
				links: [
					{ text: "DevForum post", icon: "devforum", url: "https://devforum.roblox.com/t/runtime-spatial-query-filters-params-builder/4616983", isPrimary: true }
				],

				samples: [
					{
						name: "Setup",
						source: "samples/ParamsBuilderSetup.luau",
						text: "Creates a Params object from a params instance or a config table"
					},

					{
						name: "Include list",
						source: "samples/ParamsBuilderFilters.luau",
						text: "Adds or removes instances from the include list, skips duplicates"
					}
				]
			}
		]
	},

	projects: {
		title: "Working projects:",

		list: [
			{
				name: "Where Seasons Pass",
				stat: "2M+ visits",
				text: "I was the only scripter on this game until August 2026, you can play it {link}",
				linkText: "here",
				url: "https://www.roblox.com/games/133288411471369/Where-Seasons-Pass",
				media: { name: "Where Seasons Pass clip", source: "images/projects/where-seasons-pass.mp4", poster: "images/projects/where-seasons-pass-poster.jpg" },
				isLead: true
			},

			{
				name: "Minecraft style generation",
				text: "Seeded terrain generation with snowy mountains, lakes, forests and caves",
				gallery: [
					{ name: "A generated island from above", source: "images/projects/minecraft-generation-1.jpg" },
					{ name: "A generated island with mountains and lakes", source: "images/projects/minecraft-generation-2.jpg" },
					{ name: "Close up of the generated terrain", source: "images/projects/minecraft-generation-3.jpg" }
				],
				isLead: true
			}
		],

		otherTitle: "Other:",
		winnerText: "🏆",

		other: [
			{
				name: "Floody Timer",
				text: "Made for the Coneland Jam (2024) - collabed with some friends, you can play it {link}",
				linkText: "here",
				url: "https://www.roblox.com/games/86625313920697/Floody-Timer",
				media: { name: "Floody Timer thumbnail", source: "images/projects/floody-timer.jpg" },
				isWinner: false
			},

			{
				name: "Jolly Fighting",
				text: "Made for the Freezing Jam (2024) - solo game, you can play it {link}",
				linkText: "here",
				url: "https://www.roblox.com/games/92150708856641/Jolly-Fighting",
				media: { name: "Jolly Fighting gameplay", source: "images/projects/jolly-fighting.mp4", poster: "images/projects/jolly-fighting-poster.jpg" },
				isWinner: true
			}
		]
	},

	interface: {
		title: "Icons, thumbnails & user interface:",
		iconsTitle: "Icons & thumbnails:",

		icons: [
			{ name: "ATOM icon", source: "images/gallery/atom-icon.png", shape: "Square" },
			{ name: "ATOM thumbnail", source: "images/gallery/atom-thumbnail.jpg", shape: "Wide" }
		],

		interfaceTitle: "User interface:",

		interface: [
			{ name: "Building menu with the properties and components panels", source: "images/gallery/ui-building.jpg", shape: "Wide" },
			{ name: "Add objects menu", source: "images/gallery/ui-add-objects.jpg", shape: "Wide" },
			{ name: "Main menu", source: "images/gallery/ui-main-menu.jpg", shape: "Wide" },
			{ name: "Universe select screen", source: "images/gallery/ui-universe-select.jpg", shape: "Wide" }
		]
	},

	vouches: {
		title: "Vouches:",
		apiUrl: "https://vouches.dementional.workers.dev",
		ratingText: "{rating} out of 5 stars"
	},

	login: {
		buttonLabel: "Log in",
		title: "Log in",
		codeLabel: "Code",
		showText: "Show code",
		sendText: "Log in",
		sendingText: "Checking..",
		wrongText: "That code doesn't work",
		failText: "Something went wrong, try again in a bit"
	},

	prices: {
		title: "Prices:",

		note: "Prices are negotiable and depend on how much work it is",

		lines: [
			"I don't do percent",
			"I take Paysafe, Robux or PayPal (+tax)",
			"I don't do long term work"
		],

		contactText: "Message me on Discord"
	},

	footer: "Made with <3 by dementional",

	sections: [
		{ id: "top", color: "var(--section-top)" },
		{ id: "x", axis: "X", name: "Scripting", color: "var(--section-x)" },
		{ id: "y", axis: "Y", name: "Working projects", color: "var(--section-y)" },
		{ id: "z", axis: "Z", name: "Icons, thumbnails & user interface", color: "var(--section-z)" },
		{ id: "vouches", color: "var(--section-vouches)" },
		{ id: "prices", color: "var(--section-prices)" }
	],

	themes: [
		{ name: "dark", label: "Switch to light theme" },
		{ name: "light", label: "Switch to dark theme" }
	]
};

Object.freeze(Site);

export default Site;
