local MarketplaceS = game:GetService("MarketplaceService")
local RepS = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

local modules = script:FindFirstAncestor("Modules")
local shared = RepS.Shared

local libraries = RepS.Libraries
local internal = script.Internal

local Roster = require(libraries.Roster)

local ProfileService = require(modules.Services.ProfileService)

local ProductTypes = require(internal.ProductTypes)

local Products = require(shared.Configs.Products)

local productsRoster: Roster<ProductInfo> = Roster.new(internal.Products)

const PRODUCTS: {[string]: ProductConfig} = Products.Products
const PURCHASE_HISTORY_SIZE: number = 50

type Roster<T> = Roster.Roster<T>

type Profile = ProfileService.Profile
type ProductConfig = Products.ProductConfig

type ProductInfo = ProductTypes.ProductInfo

local ProductHandler = {
	ShouldInit = true
}

function ProductHandler.Init()
	local productsFolder: Folder = internal.Products

	for productName: string in PRODUCTS do
		local module: Instance? = productsFolder:FindFirstChild(productName)
		if not module then error(`[{script.Name}]: Missing product module - "{productName}"`) end
	end

	MarketplaceS.ProcessReceipt = function(receiptInfo: {[string]: any}): Enum.ProductPurchaseDecision
		local userId: number = receiptInfo.PlayerId
		local productId: number = receiptInfo.ProductId
		local purchaseId: string = receiptInfo.PurchaseId

		local player: Player? = Players:GetPlayerByUserId(userId)
		if not player then return Enum.ProductPurchaseDecision.NotProcessedYet end

		local profile: Profile? = ProfileService.Get(player)
		if not profile then return Enum.ProductPurchaseDecision.NotProcessedYet end

		local purchases: { string } = profile:GetValueWithKey("Purchases")
		local isGranted: boolean = table.find(purchases, purchaseId) ~= nil

		if isGranted then
			local isGrantSaved: boolean = ProfileService.Save(player, "purchase save", false, true)
			local decision: Enum.ProductPurchaseDecision =
				if isGrantSaved then
					Enum.ProductPurchaseDecision.PurchaseGranted
				else
					Enum.ProductPurchaseDecision.NotProcessedYet

			return decision
		end

		local productName: string? = Products.GetProductName(productId)
		if not productName then
			warn(`[{script.Name}]: @{player.Name} bought an unknown product - {productId}`)
			return Enum.ProductPurchaseDecision.NotProcessedYet
		end

		local productConfig: ProductConfig = PRODUCTS[productName]
		local productInfo: ProductInfo? = productsRoster:Find(productName)

		if not productInfo then return Enum.ProductPurchaseDecision.NotProcessedYet end

		local isProductGranted: boolean = productInfo.Run(player, profile, productConfig)
		if not isProductGranted then return Enum.ProductPurchaseDecision.NotProcessedYet end

		profile:AddValueToKey("Purchases", purchaseId)

		local latestPurchases: { string } = profile:GetValueWithKey("Purchases")
		local purchaseCount: number = #latestPurchases

		if purchaseCount > PURCHASE_HISTORY_SIZE then
			local oldestPurchaseId: string = latestPurchases[1]
			profile:RemoveValueFromKey("Purchases", oldestPurchaseId)
		end

		local isSaved: boolean = ProfileService.Save(player, "purchase save", false, true)
		if not isSaved then return Enum.ProductPurchaseDecision.NotProcessedYet end

		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
end

return ProductHandler
