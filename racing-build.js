// Forma Racing Vite plugin. Keep the checked-in JSON as the sync and offline source.
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { dirname, resolve } from "node:path"
import { encodeRacing } from "./racing-codec.js"
import { backdropModels } from "./lobby-models.js"

export function racingBinary() {
    return {
        name: "forma-binary",
        enforce: "pre",
        apply: "build",
        transform(code, id) {
            if (!id.endsWith("/forma-assets.js")) return
            const emitted = new Map()
            const urls = /new URL\(['"]\.\/forma-sync\/([\w-]+)\.json['"],\s*import\.meta\.url\)/g
            // Reuse the parsed track data and retain just the middle LOD for lobby views.
            const landmarks = {}
            const names = new Set(Array.from(code.matchAll(urls), match => match[1]))
            if (names.delete("lobby")) names.add("lobby")
            for (const name of names) {
                const file = resolve(dirname(id), "forma-sync", name + ".json")
                this.addWatchFile(file)
                const data = JSON.parse(readFileSync(file, "utf8"))
                for (const key of backdropModels[name] ?? []) {
                    const {id, revision, lods} = data[key]
                    landmarks[key] = {id, revision, lods: [lods[1]]}
                }
                if (name === "lobby") Object.assign(data, landmarks)
                const source = encodeRacing(data)
                const hash = createHash("sha256").update(source).digest("hex").slice(0, 16)
                const fileName = "assets/" + name + "-" + hash + ".bin"
                this.emitFile({ type: "asset", fileName, source })
                emitted.set(name, fileName)
            }
            return code.replace(urls, (_, name) => {
                return 'new URL("/' + emitted.get(name) + '",globalThis.location.href)'
            })
        },
    }
}
