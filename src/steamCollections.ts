export const HIDDEN_STEAM_COLLECTION_IDS = ["local-install", "uncategorized"]

export type SteamCollectionSnapshot = {
	id: string
	displayName: string
	visibleApps: Pick<SteamAppOverview, "appid">[]
}

export type SteamCollectionsSnapshot = {
	userCollections: SteamCollectionSnapshot[]
	localGamesCollection: SteamCollectionSnapshot
	myGamesCollection: SteamCollectionSnapshot
	deckDesktopApps?: SteamCollectionSnapshot
}

const readCollection = (
	collection: SteamCollectionSnapshot | undefined
): SteamCollectionSnapshot | undefined => {
	if (!collection) return undefined

	const { id, displayName, visibleApps } = collection
	if (typeof id !== "string" || !id || typeof displayName !== "string") return undefined
	if (!Array.isArray(visibleApps)) return undefined

	const apps = []
	for (const app of visibleApps) {
		const appid = app?.appid
		if (!Number.isSafeInteger(appid) || appid <= 0) return undefined
		apps.push({ appid })
	}

	return {
		id,
		displayName,
		visibleApps: apps,
	}
}

export const readSteamCollections = (
	host: { collectionStore?: SteamCollectionsSnapshot } = window
): SteamCollectionsSnapshot | undefined => {
	try {
		// Both the global getter and individual collections can throw during startup.
		const store = host.collectionStore
		if (!store) return undefined

		const {
			userCollections,
			localGamesCollection,
			myGamesCollection,
			deckDesktopApps,
		} = store
		if (!Array.isArray(userCollections)) return undefined

		const installed = readCollection(localGamesCollection)
		const myGames = readCollection(myGamesCollection)
		const desktopApps = readCollection(deckDesktopApps)
		if (!installed || !myGames || (deckDesktopApps && !desktopApps)) return undefined

		const collections: SteamCollectionSnapshot[] = []
		for (const collection of userCollections) {
			if (HIDDEN_STEAM_COLLECTION_IDS.includes(collection.id)) continue
			const snapshot = readCollection(collection)
			if (!snapshot) return undefined
			collections.push(snapshot)
		}

		return {
			userCollections: collections,
			localGamesCollection: installed,
			myGamesCollection: myGames,
			deckDesktopApps: desktopApps,
		}
	} catch {
		return undefined
	}
}
