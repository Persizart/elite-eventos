import { useEffect, useState } from "react"
import "./CinemaNews.css"

interface Article {
  title: string
  link: string
  image: string
}

export function CinemaNews() {
  const [articles, setArticles] = useState<Article[] | null>(null)
  const [source, setSource] = useState("O Vício")
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch("/api/news", { signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (!controller.signal.aborted) {
          setSource(data.source === "Plano Crítico" ? "Plano Crítico" : "O Vício")
          setArticles(Array.isArray(data.articles) ? data.articles : [])
        }
      } catch {
        if (!controller.signal.aborted) setArticles([])
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])
  return (
    <section className="cinema-news" id="noticias" aria-labelledby="news-title">
      <header>
        <h2 id="news-title">
          <a
            href={
              source === "Plano Crítico"
                ? "https://www.planocritico.com/category/filmes/"
                : "https://ovicio.com.br/category/filmes/"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Notícias{" "}
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path d="m5 2 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.8" />
            </svg>
          </a>
        </h2>
        <span>Fonte · {source}</span>
      </header>
      {articles?.length === 0 ? (
        <div className="news-error" role="status">
          Notícias indisponíveis no momento.{" "}
          <button
            type="button"
            onClick={() => {
              setArticles(null)
              retry((x) => x + 1)
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div className="news-grid" aria-busy={!articles}>
          {articles
            ? articles.slice(0, 7).map((article) => (
                <a
                  key={article.link}
                  className="news-card"
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={article.image}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    alt=""
                    onError={(e) => {
                      e.currentTarget.hidden = true
                      setArticles((current) =>
                        current && current.length > 7 ? current.filter((item) => item.link !== article.link) : current,
                      )
                    }}
                  />
                  <h3>{article.title}</h3>
                </a>
              ))
            : Array.from({ length: 7 }, (_, i) => <div className="news-card" key={i} aria-hidden="true" />)}
        </div>
      )}
    </section>
  )
}
