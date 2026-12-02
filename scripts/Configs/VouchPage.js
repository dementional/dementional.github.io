const VouchPage = {
	form: {
		title: "Leave a vouch",
		intro: "Thanks for working with me! I'd really appreciate it if you'd share your experience",
		codeLabel: "Code",
		usernameLabel: "Roblox username",
		ratingLabel: "Rating",
		ratingText: "{rating} out of 5 stars",
		textLabel: "Feedback",
		sendText: "Send",
		sendingText: "Sending..",
		sentTitle: "Thank you! :)",
		sentText: "I'll put it up once I've read it",
		backText: "< Back"
	},

	errors: {
		"invalid-code": "That code doesn't work, it might've been used already",
		"unknown-user": "Couldn't find that Roblox user",
		"bad-rating": "Pick a rating first",
		"bad-text": "Write something first",
		"roblox-down": "Roblox isn't answering right now, try again in a bit",
		"default": "Something went wrong, try again in a bit"
	},

	admin: {
		title: "Admin panel",
		backText: "< Back",
		logOutText: "Log out",
		pendingTitle: "Waiting",
		approvedTitle: "Live",
		codesTitle: "Codes",
		noteLabel: "Who it's for",
		createText: "New code",
		approveText: "Approve",
		deleteText: "Delete",
		copyLinkText: "Copy link",
		copiedText: "Copied!",
		usedText: "Used",
		openText: "Not used yet",
		emptyText: "Nothing here",
		failText: "Something went wrong"
	}
};

Object.freeze(VouchPage);

export default VouchPage;
