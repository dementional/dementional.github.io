function PlacingService.GetTargetCFrame(): CFrame?
	local preview: Instance? = PlacingService.GetPreview()
	if not preview then return nil end

	local raycastResult: RaycastResult? = PlacingService.GetHit()
	if not raycastResult then return nil end

	local hitInstance: Instance = raycastResult.Instance
	local hitPos: Vector3 = raycastResult.Position
	local normal: Vector3 = raycastResult.Normal

	if not (hitInstance:IsA("BasePart")) then return nil end

	local gridUnitOverride: number? = PlacingService.GridUnit
	local gridUnit: number = gridUnitOverride or GRID_UNIT

	local size: Vector3 = PlacingService._Size
	local rotationCF: CFrame = PlacingService._RotationCFrame

	local gridCF: CFrame = hitInstance.CFrame
	local surfaceCF: CFrame = Snapping.GetSurfaceCFrame(gridCF, normal)

	local upVector: Vector3 = surfaceCF.UpVector
	local rightVector: Vector3 = surfaceCF.RightVector
	local lookVector: Vector3 = surfaceCF.ZVector

	local snapRightVector: Vector3, snapLookVector: Vector3, sizeX: number, sizeZ: number =
		Snapping.GetSnapAxes(surfaceCF, rotationCF, size)

	local objectsFolder: Folder = workspace.Objects
	local isObject: boolean = hitInstance:IsDescendantOf(objectsFolder)

	local hitUpVector: Vector3 = gridCF.UpVector
	local facingUp: number = normal:Dot(hitUpVector)
	local isOnGrid: boolean =
		not isObject
		and facingUp > 1 - EPSILON

	local gridPos: Vector3 = gridCF.Position
	local faceRangeU: NumberRange?
	local faceRangeV: NumberRange?

	if not isOnGrid then
		gridPos, faceRangeU, faceRangeV = Snapping.GetFaceRanges(hitInstance, hitPos, gridPos, surfaceCF)
	end

	local relativePos: Vector3 = hitPos - gridPos

	local height: number = relativePos:Dot(upVector)
	local tangentU: number = relativePos:Dot(rightVector)
	local tangentV: number = relativePos:Dot(lookVector)

	local snapU: number = relativePos:Dot(snapRightVector)
	local snapV: number = relativePos:Dot(snapLookVector)

	local snappedU: number = Snapping.SnapToGrid(snapU, gridUnit, sizeX)
	local snappedV: number = Snapping.SnapToGrid(snapV, gridUnit, sizeZ)
	local snappedOffset: Vector3 = snapRightVector * snappedU + snapLookVector * snappedV

	local snappedTangentU: number = snappedOffset:Dot(rightVector)
	local snappedTangentV: number = snappedOffset:Dot(lookVector)

	if
		faceRangeU
		and faceRangeV
	then
		local limitU: NumberRange, limitV: NumberRange = PlacingService.GetLimits(faceRangeU, faceRangeV)

		snappedTangentU = Snapping.SnapToTravel(tangentU, limitU, gridUnit)
		snappedTangentV = Snapping.SnapToTravel(tangentV, limitV, gridUnit)
	end

	local snappedPos: Vector3 = gridPos + (upVector * height) + (rightVector * snappedTangentU) + (lookVector * snappedTangentV)
	local finalCF: CFrame = PlacingService.GetFinalCFrame(surfaceCF, snappedPos, upVector)

	return finalCF
end
