const feed =
  "https://ovicio.com.br/wp-json/wp/v2/posts?categories=4&per_page=28&_fields=link,title.rendered,yoast_head_json.og_image"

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

export default async function news(_request, response) {
  try {
    const upstream = await fetch(feed, { signal: AbortSignal.timeout(6500) })
    if (!upstream.ok) throw new Error("Unavailable")
    const posts = await upstream.json()
    const articles = []
    for (const post of posts) {
      const image = post?.yoast_head_json?.og_image?.[0]?.url
      const link = post?.link
      if (
        !image?.startsWith("https://ovicio.com.br/wp-content/") ||
        !link?.startsWith("https://ovicio.com.br/") ||
        !post.title?.rendered
      )
        continue
      if (articles.some((item) => item.image === image || item.link === link)) continue
      articles.push({ title: headline(post.title.rendered), link, image })
      if (articles.length === 24) break
    }
    if (!articles.length) throw new Error("Empty")
    response.setHeader("Cache-Control", "public, max-age=60, s-maxage=900, stale-while-revalidate=3600")
    response.status(200).json({ articles })
  } catch {
    response.setHeader("Cache-Control", "no-store")
    response.status(503).json({ articles: [] })
  }
}
