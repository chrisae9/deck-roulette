import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { createDefaultSettings, INSTALLED_SOURCE_ID, MY_GAMES_SOURCE_ID } from "./collectionSettings"
import { availableRouletteSources, collectionSourceId } from "./gamePools"
import { rollGame } from "./rollGame"

const { Navigate, CloseSideMenus } = vi.hoisted(() => ({
	Navigate: vi.fn(),
	CloseSideMenus: vi.fn(),
}))
vi.mock("@decky/ui", () => ({ Navigation: { Navigate, CloseSideMenus } }))

const RunGame = vi.fn()
const settings = { ...createDefaultSettings(), excludedCollectionIds: ["skip"], yoloMode: true }
const collection = (id: string, ...ids: number[]) => ({
	id, displayName: id, visibleApps: ids.map((appid) => ({ appid })),
})

const library = () => ({
	userCollections: [collection("skip")],
	localGamesCollection: collection("local-install", 42),
	myGamesCollection: collection("my-games", 42),
})
let store: ReturnType<typeof library>

beforeEach(() => {
	store = library()
	vi.stubGlobal("window", { collectionStore: store, SteamClient: { Apps: { RunGame } } })
})
afterEach(() => {
	vi.unstubAllGlobals()
	vi.resetAllMocks()
})

describe("rolling a live Steam list", () => {
	test.each([INSTALLED_SOURCE_ID, MY_GAMES_SOURCE_ID])(
		"does not open or launch a newly excluded pick from %s",
		(id) => {
			const rendered = availableRouletteSources(store, settings.excludedCollectionIds)
				.find((source) => source.id === id)!
			expect(rendered.appIds).toEqual([42])
			store.userCollections = [collection("skip", 42)]
			expect(rollGame(rendered.id, settings)).toBe(false)
			expect(Navigate).not.toHaveBeenCalled()
			expect(CloseSideMenus).not.toHaveBeenCalled()
			expect(RunGame).not.toHaveBeenCalled()
		}
	)

	test("a direct roll still launches a game from an excluded collection", () => {
		store.userCollections = [collection("skip", 42)]
		expect(rollGame(collectionSourceId("skip"), settings)).toBe(true)
		expect(Navigate).toHaveBeenCalledWith("/library/app/42")
		expect(RunGame).toHaveBeenCalledWith("42", "", -1, 100)
	})

	test("uses the current collection by ID and skips it after deletion", () => {
		store.userCollections = [collection("skip", 10)]
		const id = collectionSourceId("skip")
		store.userCollections = [{ ...collection("skip", 20), displayName: "Renamed" }]
		expect(rollGame(id, settings)).toBe(true)
		expect(Navigate).toHaveBeenCalledWith("/library/app/20")
		store.userCollections = []
		expect(rollGame(id, settings)).toBe(false)
		expect(Navigate).toHaveBeenCalledTimes(1)
		expect(RunGame).not.toHaveBeenCalled()
	})

	test("rechecks installation after navigating", () => {
		Navigate.mockImplementationOnce(() => { store.localGamesCollection.visibleApps = [] })
		expect(rollGame(INSTALLED_SOURCE_ID, settings)).toBe(true)
		expect(RunGame).not.toHaveBeenCalled()
	})

	test("fails closed during library loading", () => {
		vi.stubGlobal("window", { get collectionStore() { throw new Error("loading") } })
		expect(rollGame(INSTALLED_SOURCE_ID, settings)).toBe(false)
		expect(Navigate).not.toHaveBeenCalled()
	})

	test("missing settings permit only direct rolls without YOLO", () => {
		store.userCollections = [collection("skip", 42)]
		expect(rollGame(INSTALLED_SOURCE_ID)).toBe(false)
		expect(rollGame(collectionSourceId("skip"))).toBe(true)
		expect(Navigate).toHaveBeenCalledTimes(1)
		expect(RunGame).not.toHaveBeenCalled()
	})
})
