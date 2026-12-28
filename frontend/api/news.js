import backup from "../scripts/news-backup.js"
function headline(value) {
  const entities = { amp: "&", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—" }
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (match, entity) => {
      if (!entity.startsWith("#")) return Object.hasOwn(entities, entity) ? entities[entity] : match
      const code = Number(entity.slice(1).replace(/^x/i, "0x"))
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
    })
    .trim()
}

async function readSource(origin, category) {
  const url =
    origin +
    "/wp-json/wp/v2/posts?categories=" +
    category +
    "&per_page=24&_fields=link,title.rendered,yoast_head_json.og_image"
  const upstream = await fetch(url, {
    signal: AbortSignal.timeout(4200),
    headers: {
      Accept: "application/json",
      "User-Agent": "PersiEventos/1.0 (+https://elite-eventos.vercel.app/events)",
    },
  })
  if (!upstream.ok) throw new Error("HTTP " + upstream.status)
  const posts = await upstream.json()
  const articles = []
  for (const post of posts) {
    const image = post?.yoast_head_json?.og_image?.[0]?.url
    const link = post?.link
    if (!image?.startsWith(origin + "/wp-content/") || !link?.startsWith(origin + "/") || !post.title?.rendered)
      continue
    if (articles.some((item) => item.image === image || item.link === link)) continue
    articles.push({ title: headline(post.title.rendered), link, image })
    if (articles.length === 24) break
  }
  if (articles.length < 7) throw new Error("Insufficient articles")
  return articles
}
export default async function news(_request, response) {
  let articles,
    source = "O Vício"
  try {
    articles = await readSource("https://ovicio.com.br", 4)
  } catch (error) {
    console.warn("O Vício:", error.message)
    try {
      articles = await readSource("https://www.planocritico.com", 4029)
      source = "Plano Crítico"
    } catch (error) {
      console.warn("Plano Crítico:", error.message)
      articles = backup
    }
  }
  const archived = articles === backup
  response.setHeader(
    "Cache-Control",
    archived ? "public, max-age=30, s-maxage=120" : "public, max-age=60, s-maxage=900, stale-while-revalidate=3600",
  )
  response.status(200).json({ articles, source, archived })
}
