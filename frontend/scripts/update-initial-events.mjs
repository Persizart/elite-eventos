import { writeFile } from "node:fs/promises"

const apiUrl = process.env.VITE_API_URL
if (apiUrl) {
  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/events`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    if (!Array.isArray(data.events)) throw new Error("Invalid events response")
    await writeFile(
      new URL("../src/data/initial-events.json", import.meta.url),
      `${JSON.stringify(data.events, null, 2)}\n`,
    )
  } catch (error) {
    console.warn("Using the committed events snapshot:", error)
  }
}
