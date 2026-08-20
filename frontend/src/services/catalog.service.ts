import { api } from "./api"

export interface CatalogMovie {
  externalId: string
  title: string
  description: string
  posterUrl: string | null
  releaseDate: string | null
  source: "TMDB"
}

export async function searchCatalogMovies(
  query: string,
) {
  const response = await api.get<{
    results: CatalogMovie[]
  }>("/catalog/movies/search", {
    params: {
      query,
    },
  })

  return response.data.results
}