import { searchMovies } from "./tmdb.provider"

export async function searchCatalogMovies(query: string) {
  const normalizedQuery = query.trim()

  if (normalizedQuery.length < 2) {
    throw new Error("A busca deve possuir pelo menos 2 caracteres")
  }

  return searchMovies(normalizedQuery)
}
