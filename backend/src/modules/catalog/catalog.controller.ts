import type { Request, Response } from "express"

import { searchCatalogMovies } from "./catalog.service"

export async function searchMoviesController(
  req: Request,
  res: Response,
) {
  const query = req.query.query

  if (typeof query !== "string") {
    return res.status(400).json({
      message: "Parâmetro query é obrigatório",
    })
  }

  try {
    const movies = await searchCatalogMovies(query)

    return res.status(200).json({
      results: movies,
    })
  } catch (error) {
    console.error(error)

    return res.status(502).json({
      message: "Não foi possível consultar o catálogo de filmes",
    })
  }
}