local RateLimitService = {}

function RateLimitService.Consume(
	player: Player,
	name: string,
	cost: number?
): boolean
	local rateLimitConfig: RateLimitConfig? = RATE_LIMITS[name]
	if not rateLimitConfig then error(`[{script.Name}]: Missing rate limit - "{name}"`) end

	local maxTokens: number = rateLimitConfig.MaxTokens
	local tokensPerSecond: number = rateLimitConfig.TokensPerSecond

	local userId: number = player.UserId
	local currentClock: number = os.clock()
	local requestCost: number = cost or 1

	local buckets: {[string]: Bucket} = playerBuckets[userId] or {}
	playerBuckets[userId] = buckets

	local bucket: Bucket = buckets[name] or {
		Tokens = maxTokens,
		UpdateClock = currentClock,
		IsThrottled = false
	}

	buckets[name] = bucket

	local tokens: number = bucket.Tokens
	local updateClock: number = bucket.UpdateClock

	local updateElapsed: number = currentClock - updateClock
	local refilledTokens: number = math.min(maxTokens, tokens + updateElapsed * tokensPerSecond)
	local hasTokens: boolean = refilledTokens >= requestCost

	bucket.UpdateClock = currentClock

	if hasTokens then
		bucket.Tokens = refilledTokens - requestCost
		bucket.IsThrottled = false

		return true
	end

	local isThrottled: boolean = bucket.IsThrottled
	if not isThrottled then warn(`[{script.Name}]: Throttled @{player.Name} - "{name}"`) end

	bucket.Tokens = refilledTokens
	bucket.IsThrottled = true

	return false
end

do
	Players.PlayerRemoving:Connect(function(player: Player)
		local userId: number = player.UserId
		playerBuckets[userId] = nil
	end)
end

return RateLimitService
