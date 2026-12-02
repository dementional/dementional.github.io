local ObjectReconciliationService = {}

local function GetLatestPrediction(keyState: KeyState): Prediction?
	local predictions: { Prediction } = keyState.Predictions
	local predictionCount: number = #predictions
	local latestPrediction: Prediction? = predictions[predictionCount]

	return latestPrediction
end

function ObjectReconciliationService.Predict(
	object: Instance,
	propertyInfo: PropertyInfo,
	value: any,
	sharedSequence: number?
): number
	local objectState: ObjectState = ObjectReconciliationService.GetState(object)
	local keys: {[string]: KeyState} = objectState.Keys

	local key: string = propertyInfo.Key
	local keyState: KeyState? = keys[key]

	if not keyState then
		keyState = {
			Property = propertyInfo,

			Confirmed = propertyInfo.Get(object),
			ConfirmedSequence = 0,

			Predictions = {}
		}

		keys[key] = keyState
	end

	if not sharedSequence then objectState.Sequence += 1 end

	local sequence: number = sharedSequence or objectState.Sequence
	local predictions: { Prediction } = keyState.Predictions

	table.insert(predictions, {
		Sequence = sequence,
		Value = value
	})

	propertyInfo.Set(object, value)

	return sequence
end

function ObjectReconciliationService.Resolve(
	object: Instance,
	sequence: number,
	isAccepted: boolean
)
	local objectState: ObjectState? = objectStates[object]
	if not objectState then return end

	local keys: {[string]: KeyState} = objectState.Keys

	for key: string, keyState: KeyState in keys do
		local predictions: { Prediction } = keyState.Predictions
		local resolvedIndex: number?

		for index: number, prediction: Prediction in predictions do
			local predictionSequence: number = prediction.Sequence
			if not (predictionSequence == sequence) then continue end

			resolvedIndex = index
			break
		end

		if not (resolvedIndex) then continue end

		local resolvedPrediction: Prediction = table.remove(predictions, resolvedIndex)
		local isReportedByServer: boolean = keyState.ConfirmedSequence >= sequence

		if
			isAccepted
			and not isReportedByServer
		then
			keyState.Confirmed = resolvedPrediction.Value
			keyState.ConfirmedSequence = sequence
		end

		local propertyInfo: PropertyInfo = keyState.Property
		local latestPrediction: Prediction? = GetLatestPrediction(keyState)

		if latestPrediction then
			local predictedValue: any = latestPrediction.Value

			propertyInfo.Set(object, predictedValue)
			continue
		end

		local confirmedValue: any = keyState.Confirmed
		propertyInfo.Set(object, confirmedValue)
		keys[key] = nil
	end

	local hasPendingKeys: boolean = next(keys) ~= nil
	if hasPendingKeys then return end

	Untrack(object)
end

return ObjectReconciliationService
