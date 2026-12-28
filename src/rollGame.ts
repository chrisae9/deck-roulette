import type { PluginSettings } from "./collectionSettings"
import { availableRouletteSources } from "./gamePools"
import { readSteamCollections } from "./steamCollections"
import { navigateToRandomGame } from "./utils"
import { launchInstalledGame } from "./yoloMode"

export const rollGame = (sourceId: string, settings?: PluginSettings): boolean => {
	// Steam can change a collection while Quick Access is open.
	const library = readSteamCollections()
	if (!library) return false
	const source = availableRouletteSources(
		library,
		settings?.excludedCollectionIds ?? []
	).find(({ id }) => id === sourceId)
	if (!source || (!settings && source.kind !== "collection")) return false

	const appId = navigateToRandomGame(source.appIds)
	if (appId === undefined) return false
	if (!settings?.yoloMode) return true

	// Navigation can change Steam's library state. Recheck before launching.
	const current = readSteamCollections()
	if (current) {
		const installedIds = new Set([
			...current.localGamesCollection.visibleApps.map(({ appid }) => appid),
			...(current.deckDesktopApps?.visibleApps ?? []).map(({ appid }) => appid),
		])
		launchInstalledGame(appId, installedIds)
	}
	return true
}
