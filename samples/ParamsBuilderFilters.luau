function ParamsBuilder._Rebuild(params: Params)
	local paramsInstance: RaycastParams | OverlapParams = params._ParamsInstance

	paramsInstance.IncludeInstances = params._IncludeInstances
	paramsInstance.ExcludeInstances = params._ExcludeInstances

	paramsInstance.RespectCanCollide = params.RespectCanCollide
	paramsInstance.CollisionGroup = params.CollisionGroup
	paramsInstance.BruteForceAllSlow = params.BruteForceAllSlow
end

function ParamsBuilder.Include(params: Params, instances: Instance | { Instance })
	if typeof(instances) ~= "table" then
		instances = { instances } end

	for _, instance: Instance in instances do
		local index: number? = table.find(params._IncludeInstances, instance)
		if index then continue end

		table.insert(params._IncludeInstances, instance)
	end

	params:_Rebuild()
end

function ParamsBuilder.RemoveInclude(params: Params, instances: Instance | { Instance })
	if typeof(instances) ~= "table" then
		instances = { instances } end

	for index: number = #params._IncludeInstances, 1, -1 do
		local instance: Instance = params._IncludeInstances[index]
		local otherIndex: number = table.find(instances, instance)

		if not otherIndex then continue end

		table.remove(params._IncludeInstances, index)
	end

	params:_Rebuild()
end

function ParamsBuilder.ClearInclude(params: Params)
	table.clear(params._IncludeInstances)
	params:_Rebuild(params)
end
