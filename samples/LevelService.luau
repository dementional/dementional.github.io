local RepS = game:GetService("ReplicatedStorage")

local modules = script:FindFirstAncestor("Modules")
local shared = RepS.Shared

local Utility = require(shared.Utility)
local Types = require(shared.Types)

local ProfileService = require(modules.Services.ProfileService)

local Levels = require(shared.Configs.Levels)

const MAX_LEVEL: number = Levels.MaxLevel

type Profile = ProfileService.Profile

local LevelService = {}

function LevelService.SetLevel(player: Player, level: number)
	local profile: Profile? = ProfileService.Get(player)
	if not profile then return end

	local clampedLevel: number = math.clamp(level, 1, MAX_LEVEL)

	profile:SetValueWithKey("Experience", 0)
	profile:SetValueWithKey("Level", clampedLevel)
end

function LevelService.SetExperience(player: Player, experience: number)
	local profile: Profile? = ProfileService.Get(player)
	if not profile then return end

	local currentExperience: number = profile:GetValueWithKey("Experience")
	LevelService.IncrementExperience(player, experience - currentExperience)
end

function LevelService.IncrementExperience(player: Player, amount: number)
	local profile: Profile? = ProfileService.Get(player)
	if not profile then return end

	local startLevel: number = profile:GetValueWithKey("Level")
	local startExperience: number = profile:GetValueWithKey("Experience")

	local level: number = startLevel
	local experience: number = math.max(startExperience + amount, 0)

	while level < MAX_LEVEL do
		local requiredExperience: number = Levels.GetRequiredExperience(level)
		if experience < requiredExperience then break end

		experience -= requiredExperience
		level += 1
	end

	local hasLeveledUp: boolean = level > startLevel
	if hasLeveledUp then profile:SetValueWithKey("Level", level) end

	profile:SetValueWithKey("Experience", experience)
end

return LevelService
