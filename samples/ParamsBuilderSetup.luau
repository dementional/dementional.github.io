local ParamsBuilder = {}
ParamsBuilder.__index = ParamsBuilder

function ParamsBuilder.new(paramsInstance: ParamsInstance?): Params
	local params: Params = setmetatable({
		_IncludeInstances = {},
		_ExcludeInstances = {},

		RespectCanCollide = false,
		CollisionGroup = "Default",
		BruteForceAllSlow = false,

		_ParamsInstance = paramsInstance
	}, ParamsBuilder)

	return params
end

function ParamsBuilder.fromConfig(
	paramsInstance: ParamsInstance,
	paramsConfig: ParamsConfig
): Params
	local params: Params = ParamsBuilder.new(paramsInstance)

	if paramsConfig.IncludeInstances then
		params._IncludeInstances = table.clone(paramsConfig.IncludeInstances) end

	if paramsConfig.ExcludeInstances then
		params._ExcludeInstances = table.clone(paramsConfig.ExcludeInstances) end

	if paramsConfig.RespectCanCollide ~= nil then
		params.RespectCanCollide = paramsConfig.RespectCanCollide end

	if paramsConfig.CollisionGroup then
		params.CollisionGroup = paramsConfig.CollisionGroup end

	if paramsConfig.BruteForceAllSlow ~= nil then
		params.BruteForceAllSlow = paramsConfig.BruteForceAllSlow end

	return params
end
