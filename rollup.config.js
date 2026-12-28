import deckyPlugin from "@decky/rollup"
import { readdir, readFile } from "node:fs/promises"
import { resolve, sep } from "node:path"

const config = deckyPlugin({ output: { sourcemapExcludeSources: true } })

// The store packages dist/ but skips directories named src, even inside dist/.
const api = "node_modules/@decky/api"
const licenseFiles = {
	"THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.md",
	"third_party/react-icons/LICENSE": "node_modules/react-icons/LICENSE",
	"third_party/decky-api/LICENSE": `${api}/LICENSE`,
	"third_party/decky-api/README.md": `${api}/README.md`,
	"third_party/decky-api/package.json": `${api}/package.json`,
	"third_party/decky-api/source/index.ts": `${api}/src/index.ts`,
	"third_party/decky-api/source/types.ts": `${api}/src/types.ts`,
	"third_party/decky-api/source/types.d.ts": `${api}/src/types.d.ts`,
	"third_party/decky-api/dist/index.js": `${api}/dist/index.js`,
	"third_party/decky-api/dist/index.d.ts": `${api}/dist/index.d.ts`,
	"third_party/decky-api/dist/types.js": `${api}/dist/types.js`,
	"third_party/decky-api/dist/types.d.ts": `${api}/dist/types.d.ts`,
	"rebuild/pnpm-lock.yaml": "pnpm-lock.yaml",
	"rebuild/rollup.config.js": "rollup.config.js",
	"rebuild/tsconfig.json": "tsconfig.json",
}

config.plugins.push({
	name: "license-files",
	async generateBundle() {
		const files = { ...licenseFiles }
		for (const path of await readdir(new URL("./src/", import.meta.url), { recursive: true })) {
			if (!/\.tsx?$/.test(path)) continue
			const name = path.split(sep).join("/")
			files[`rebuild/source/${name}`] = `src/${name}`
		}

		for (const [fileName, path] of Object.entries(files)) {
			const input = resolve(import.meta.dirname, path)
			this.addWatchFile(input)
			this.emitFile({ type: "asset", fileName, source: await readFile(input) })
		}
	},
})

export default config
