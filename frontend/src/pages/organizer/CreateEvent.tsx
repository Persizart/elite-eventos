import {
  useEffect,
  useMemo,
  useState,
} from "react"

import type {
  FormEvent,
} from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import axios from "axios"

import {
  OrganizerShell,
} from "../../components/organizer/OrganizerShell"

import {
  searchCatalogMovies,
} from "../../services/catalog.service"

import type {
  CatalogMovie,
} from "../../services/catalog.service"

import {
  createOrganizerEvent,
} from "../../services/organizer.service"

import {
  getStoredUser,
} from "../../services/auth.service"

import "./Organizer.css"

export function CreateEvent() {
  const navigate = useNavigate()

  const user = useMemo(
    () => getStoredUser(),
    [],
  )

  const [query, setQuery] =
    useState("")

  const [movies, setMovies] =
    useState<CatalogMovie[]>([])

  const [selectedMovie, setSelectedMovie] =
    useState<CatalogMovie | null>(null)

  const [venue, setVenue] =
    useState("")

  const [city, setCity] =
    useState("")

  const [eventDate, setEventDate] =
    useState("")

  const [price, setPrice] =
    useState("")

  const [capacity, setCapacity] =
    useState("")

  const [searching, setSearching] =
    useState(false)

  const [creating, setCreating] =
    useState(false)

  const [error, setError] =
    useState("")

  useEffect(() => {
    if (
      !user ||
      user.role !== "ORGANIZER"
    ) {
      navigate("/login")
    }
  }, [navigate, user])

  if (
    !user ||
    user.role !== "ORGANIZER"
  ) {
    return null
  }

  async function handleSearch(
    event: FormEvent,
  ) {
    event.preventDefault()

    const normalizedQuery =
      query.trim()

    if (normalizedQuery.length < 2) {
      setError(
        "Digite pelo menos 2 caracteres.",
      )
      return
    }

    setSearching(true)
    setError("")
    setSelectedMovie(null)

    try {
      const result =
        await searchCatalogMovies(
          normalizedQuery,
        )

      setMovies(result)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível consultar a TMDb.",
        )
      } else {
        setError(
          "Não foi possível consultar a TMDb.",
        )
      }
    } finally {
      setSearching(false)
    }
  }

  async function handleCreate(
    event: FormEvent,
  ) {
    event.preventDefault()

    if (!selectedMovie) {
      setError(
        "Selecione um filme do catálogo.",
      )
      return
    }

    setCreating(true)
    setError("")

    try {
      await createOrganizerEvent({
        externalId:
          selectedMovie.externalId,
        venue: venue.trim(),
        city: city.trim(),
        eventDate,
        price: Number(price),
        capacity: Number(capacity),
      })

      navigate("/organizer")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível criar o evento.",
        )
      } else {
        setError(
          "Não foi possível criar o evento.",
        )
      }
    } finally {
      setCreating(false)
    }
  }

  return (
    <OrganizerShell active="create">
      <section className="organizer-page-heading">
        <div>
          <h1>Criar evento</h1>
          <p>
            Escolha um filme da TMDb e configure
            os dados da sessão.
          </p>
        </div>

        <Link
          to="/organizer"
          className="organizer-secondary-button"
        >
          Voltar ao painel
        </Link>
      </section>

      <div className="organizer-form-layout">
        <section className="organizer-panel organizer-form-panel">
          <div className="organizer-form-step">
            <div>
              <h2>Escolha o filme</h2>
              <p>
                Busque no catálogo e selecione o título
                que será usado no evento.
              </p>
            </div>
          </div>

          {!selectedMovie && (
            <>
              <form
                onSubmit={handleSearch}
                className="organizer-search-form"
              >
                <div className="organizer-field organizer-field--grow">
                  <label htmlFor="movie">
                    Buscar na TMDb
                  </label>
                  <input
                    id="movie"
                    type="search"
                    placeholder="Ex.: Batman"
                    value={query}
                    onChange={(event) =>
                      setQuery(event.target.value)
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="organizer-primary-button organizer-search-form__button"
                  disabled={searching}
                >
                  {searching
                    ? "Buscando..."
                    : "Buscar"}
                </button>
              </form>

              {error && (
                <div
                  className="organizer-alert"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {movies.length > 0 && (
                <div className="organizer-movie-grid">
                  {movies.map((movie) => (
                    <article
                      key={movie.externalId}
                      className="organizer-movie-card"
                    >
                      <div className="organizer-movie-card__poster">
                        {movie.posterUrl ? (
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                          />
                        ) : (
                          <span>Sem imagem</span>
                        )}
                      </div>

                      <div className="organizer-movie-card__body">
                        <h3>{movie.title}</h3>

                        {movie.releaseDate && (
                          <span className="organizer-movie-card__date">
                            {movie.releaseDate}
                          </span>
                        )}

                        {movie.description && (
                          <p>{movie.description}</p>
                        )}

                        <button
                          type="button"
                          className="organizer-row-button organizer-row-button--primary"
                          onClick={() => {
                            setSelectedMovie(movie)
                            setError("")
                          }}
                        >
                          Selecionar
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {selectedMovie && (
            <div className="organizer-selected-movie">
              <div className="organizer-selected-movie__poster">
                {selectedMovie.posterUrl ? (
                  <img
                    src={selectedMovie.posterUrl}
                    alt={selectedMovie.title}
                  />
                ) : (
                  <span>E</span>
                )}
              </div>

              <div className="organizer-selected-movie__copy">
                <span>Filme selecionado</span>
                <h3>{selectedMovie.title}</h3>
                {selectedMovie.releaseDate && (
                  <p>{selectedMovie.releaseDate}</p>
                )}
              </div>

              <button
                type="button"
                className="organizer-row-button organizer-row-button--secondary"
                onClick={() => {
                  setSelectedMovie(null)
                  setMovies([])
                  setError("")
                }}
              >
                Trocar filme
              </button>
            </div>
          )}
        </section>

        <section
          className={
            selectedMovie
              ? "organizer-panel organizer-form-panel"
              : "organizer-panel organizer-form-panel organizer-form-panel--disabled"
          }
        >
          <div className="organizer-form-step">
            <div>
              <h2>Configure o evento</h2>
              <p>
                Defina local, cidade, data, preço e
                capacidade antes de criar o rascunho.
              </p>
            </div>
          </div>

          {selectedMovie ? (
            <form
              onSubmit={handleCreate}
              className="organizer-event-form"
            >
              <div className="organizer-form-grid">
                <div className="organizer-field">
                  <label htmlFor="venue">
                    Local
                  </label>
                  <input
                    id="venue"
                    type="text"
                    value={venue}
                    onChange={(event) =>
                      setVenue(event.target.value)
                    }
                    placeholder="Ex.: Cine Glauber Rocha"
                    required
                  />
                </div>

                <div className="organizer-field">
                  <label htmlFor="city">
                    Cidade
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={city}
                    onChange={(event) =>
                      setCity(event.target.value)
                    }
                    placeholder="Salvador - BA"
                    required
                  />
                </div>

                <div className="organizer-field">
                  <label htmlFor="date">
                    Data e horário
                  </label>
                  <input
                    id="date"
                    type="datetime-local"
                    value={eventDate}
                    onChange={(event) =>
                      setEventDate(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="organizer-field">
                  <label htmlFor="price">
                    Preço
                  </label>
                  <input
                    id="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) =>
                      setPrice(event.target.value)
                    }
                    placeholder="39.90"
                    required
                  />
                </div>

                <div className="organizer-field organizer-field--full">
                  <label htmlFor="capacity">
                    Capacidade
                  </label>
                  <input
                    id="capacity"
                    type="number"
                    min="1"
                    step="1"
                    value={capacity}
                    onChange={(event) =>
                      setCapacity(event.target.value)
                    }
                    placeholder="150"
                    required
                  />
                </div>
              </div>

              {error && (
                <div
                  className="organizer-alert"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="organizer-form-actions">
                <Link
                  to="/organizer"
                  className="organizer-secondary-button"
                >
                  Cancelar
                </Link>

                <button
                  type="submit"
                  className="organizer-primary-button"
                  disabled={creating}
                >
                  {creating
                    ? "Criando..."
                    : "Criar rascunho"}
                </button>
              </div>
            </form>
          ) : (
            <div className="organizer-locked-step">
              Selecione um filme para liberar
              a configuração do evento.
            </div>
          )}
        </section>
      </div>
    </OrganizerShell>
  )
}