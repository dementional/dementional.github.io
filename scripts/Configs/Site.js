const Site = {
	name: "dementional",
	greeting: {
		text: "Hi, I'm {{dementional}}",
		face: ":)",
		wink: ";)"
	},

	intro: [
		"I've been a Roblox developer for 7 years now and have accumulated experience over time, starting from free models all the way to making my own games from scratch",
		"I can script, build UI and draw a bit"
	],

	facts: "Self-taught developer | 🇷🇴 (Romania) | EET/EEST timezone",

	heroIcon: "leaf",

	lightbox: {
		closeText: "Close",
		previousText: "Previous picture",
		nextText: "Next picture"
	},

	contacts: [
		{ name: "Discord", icon: "discord", url: "https://discord.com/users/872750679238803568", isPrimary: true },
		{ name: "Email", icon: "email", url: "mailto:dimensionalrobloxyt@gmail.com", isPrimary: true },
		{ name: "Roblox", icon: "roblox", url: "https://www.roblox.com/users/1331779937/profile", isPrimary: false }
	],

	scripting: {
		title: "Scripting:",

		samplesTitle: "Code from my current project:",
		samplesMedia: { name: "Gameplay from my current project", source: "images/projects/current-project.mp4" },
		copyText: "Copy",
		expandText: "Show all",
		collapseText: "Show less",
		copiedText: "Copied!",
		copyFailText: "Couldn't copy that",

		samples: [
			{
				name: "Rate limiter",
				source: "samples/RateLimitService.luau",
				text: "A token bucket per player and per action, it refills over time, only warns once when someone gets throttled and cleans up when they leave"
			},

			{
				name: "Purchases",
				source: "samples/ProductHandler.luau",
				text: "Handles Robux purchases so nobody pays twice or loses what they bought, it keeps track of every purchase and only gives the okay once it's saved"
			},

			{
				name: "Leveling",
				source: "samples/LevelService.luau",
				text: "Gives players XP and levels them up, even a few levels at once if they get a lot of XP in one go"
			}
		],

		openSourceProjects: [
			{
				title: "Placing Service",
				logo: "images/placing-service.png",
				tag: "Open source",
				text: "I couldn't quite find a placement system that fit my use case, so I built my own from scratch and shared it, it handles object previewing, snapping, rotation and placement validation all in one place",
				links: [
					{ text: "DevForum post", icon: "devforum", url: "https://devforum.roblox.com/t/opensource-placing-system-placing-service/3822456", isPrimary: true },
					{ text: "GitHub", icon: "github", url: "https://github.com/dementional/PlacingService", isPrimary: false }
				],

				samples: [
					{
						name: "Surface snapping",
						source: "samples/PlacingTarget.luau",
						text: "Gets the snapped CFrame the preview would be placed at based on where the mouse is, works on any surface"
					},

					{
						name: "Validation",
						source: "samples/PlacingValidation.luau",
						text: "Checks if the object overlaps anything, the server also checks everything the client sends before placing it"
					}
				]
			},

			{
				title: "Params Builder",
				logo: "images/params-builder.png",
				tag: "Open source",
				text: "A small wrapper for RaycastParams and OverlapParams so you can update the included and excluded instances at runtime",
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
						text: "Adds or removes instances from the include list, duplicates are ignored"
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
				text: "A game I was the sole scripter for up until August 2026, which can be played {link}",
				linkText: "here",
				url: "https://www.roblox.com/games/133288411471369/Where-Seasons-Pass",
				media: { name: "Where Seasons Pass clip", source: "images/projects/where-seasons-pass.mp4" },
				isLead: true
			},

			{
				name: "Minecraft style generation",
				text: "Terrain generation with multiple biomes, it makes snowy mountains, lakes, forests and caves, with a unique seed",
				gallery: [
					{ name: "A generated island from above", source: "images/projects/minecraft-generation-1.jpg" },
					{ name: "A generated island with mountains and lakes", source: "images/projects/minecraft-generation-2.jpg" },
					{ name: "Close up of the generated terrain", source: "images/projects/minecraft-generation-3.jpg" }
				],
				isLead: false
			}
		],

		otherTitle: "Other:",
		winnerText: "🏆",

		other: [
			{
				text: "Made for the Coneland Jam (2024) - collabed with some friends: {link}",
				linkText: "Floody Timer",
				url: "https://www.roblox.com/games/86625313920697/Floody-Timer",
				media: { name: "Floody Timer thumbnail", source: "images/projects/floody-timer.jpg" },
				isWinner: false
			},

			{
				text: "Made for the Freezing Jam (2024) - solo game: {link}",
				linkText: "Jolly Fighting",
				url: "https://www.roblox.com/games/92150708856641/Jolly-Fighting",
				media: { name: "Jolly Fighting gameplay", source: "images/projects/jolly-fighting.mp4" },
				isWinner: true
			}
		]
	},

	interface: {
		title: "Icons/thumbnails & user interface:",
		iconsTitle: "Icons/thumbnails:",

		icons: [
			{ name: "ATOM icon", source: "images/gallery/atom-icon.png", shape: "Square" },
			{ name: "ATOM thumbnail", source: "images/gallery/atom-thumbnail.jpg", shape: "Wide" }
		],

		interfaceTitle: "User interface:",

		interface: [
			{ name: "Building UI with the properties and components panels", source: "images/gallery/ui-building.jpg", shape: "Wide" },
			{ name: "Add objects menu", source: "images/gallery/ui-add-objects.jpg", shape: "Wide" },
			{ name: "Main menu", source: "images/gallery/ui-main-menu.jpg", shape: "Wide" },
			{ name: "Universe select screen", source: "images/gallery/ui-universe-select.jpg", shape: "Wide" }
		]
	},

	prices: {
		title: "Prices:",

		note: "Prices are negotiable and really dependent on the amount of effort I have to put in",

		lines: [
			"I do not do percent",
			"I do either Paysafe, Robux or Paypal (+tax)",
			"I do not work long term"
		],

		contactText: "Message me on Discord"
	},

	footer: "Made by dementional :)",

	sections: [
		{ id: "top", color: "#ffcd6e" },
		{ id: "x", axis: "X", name: "Scripting", color: "#f07a7f" },
		{ id: "y", axis: "Y", name: "Working projects", color: "#7fd49a" },
		{ id: "z", axis: "Z", name: "Icons/thumbnails & user interface", color: "#6fa4f5" },
		{ id: "prices", color: "#cead86" }
	],

	themes: [
		{ name: "dark", label: "Switch to light theme", color: "#24262e" },
		{ name: "light", label: "Switch to dark theme", color: "#efe7d6" }
	]
};

Object.freeze(Site);

export default Site;
