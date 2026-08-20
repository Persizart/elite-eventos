const TMDB_BASE_URL = "https://api.themoviedb.org/3"
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500"

interface TMDbMovie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  release_date?: string
}

interface TMDbSearchResponse {
  page: number
  results: TMDbMovie[]
  total_pages: number
  total_results: number
}

function getApiKey() {
  const apiKey = process.env.TMDB_API_KEY

  if (!apiKey) {
    throw new Error("TMDB_API_KEY não definida")
  }

  return apiKey
}

export async function searchMovies(query: string) {
  const params = new URLSearchParams({
    api_key: getApiKey(),
    query,
    language: "pt-BR",
    include_adult: "false",
  })

  const response = await fetch(
    `${TMDB_BASE_URL}/search/movie?${params.toString()}`,
  )

  if (!response.ok) {
    throw new Error(`Erro ao consultar TMDb: ${response.status}`)
  }

  const data = (await response.json()) as TMDbSearchResponse

  return data.results.map((movie) => ({
    externalId: String(movie.id),
    title: movie.title,
    description: movie.overview,
    posterUrl: movie.poster_path
      ? `${TMDB_IMAGE_URL}${movie.poster_path}`
      : null,
    releaseDate: movie.release_date || null,
    source: "TMDB" as const,
  }))
}

export async function getMovieById(externalId: string) {
  const params = new URLSearchParams({
    api_key: getApiKey(),
    language: "pt-BR",
  })

  const response = await fetch(
    `${TMDB_BASE_URL}/movie/${externalId}?${params.toString()}`,
  )

  if (!response.ok) {
    if (response.status === 404) {
      return null
    }

    throw new Error(`Erro ao consultar TMDb: ${response.status}`)
  }

  const movie = (await response.json()) as TMDbMovie

  return {
    externalId: String(movie.id),
    title: movie.title,
    description: movie.overview,
    posterUrl: movie.poster_path
      ? `${TMDB_IMAGE_URL}${movie.poster_path}`
      : null,
    releaseDate: movie.release_date || null,
    source: "TMDB" as const,
  }
}