import { baseApi } from "../api/baseApi";
import type {
  Credits,
  Genre,
  IMedia,
  IMediaVideo,
  MovieDetails,
  PersonDetails,
  SeasonDetails,
  PersonCredits,
} from "./types";

const LANG_KEY = "justwatchlanguage";

const getLanguage = (): string => localStorage.getItem(LANG_KEY) ?? "en";

export const homeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTrending: builder.query<IMedia, string>({
      query: (page: string) =>
        `/trending/all/day?language=${getLanguage()}&page=${page}`,
    }),
    getSearchMovie: builder.query<IMedia, string>({
      query: (keyword: string) =>
        `/search/movie?query=${encodeURIComponent(keyword)}&language=${getLanguage()}`,
    }),
    getSearchTv: builder.query<IMedia, string>({
      query: (keyword: string) =>
        `/search/tv?query=${encodeURIComponent(keyword)}&language=${getLanguage()}`,
    }),
    getMovieById: builder.query<MovieDetails, string>({
      query: (id: string) => `/movie/${id}?language=${getLanguage()}`,
    }),
    getMovieVideos: builder.query<IMediaVideo, string>({
      query: (id: string) => `/movie/${id}/videos?language=${getLanguage()}`,
    }),
    getTvById: builder.query<MovieDetails, string>({
      query: (id: string) => `/tv/${id}?language=${getLanguage()}`,
    }),
    getTvVideos: builder.query<IMediaVideo, string>({
      query: (id: string) => `/tv/${id}/videos?language=${getLanguage()}`,
    }),
    getSeasonDetails: builder.query<
      SeasonDetails,
      { tvId: string; seasonNumber: string }
    >({
      query: ({ tvId, seasonNumber }) =>
        `/tv/${tvId}/season/${seasonNumber}?language=${getLanguage()}`,
    }),
    getMovieList: builder.query<
      IMedia,
      { category: "popular" | "top_rated" | "now_playing"; page: string }
    >({
      query: ({ category, page }) =>
        `/movie/${category}?language=${getLanguage()}&page=${page}`,
    }),
    getTvList: builder.query<
      IMedia,
      { category: "popular" | "top_rated" | "on_the_air"; page: string }
    >({
      query: ({ category, page }) =>
        `/tv/${category}?language=${getLanguage()}&page=${page}`,
    }),
    getGenres: builder.query<{ genres: Genre[] }, "movie" | "tv">({
      query: (kind) => `/genre/${kind}/list?language=${getLanguage()}`,
    }),
    discoverByGenre: builder.query<
      IMedia,
      { kind: "movie" | "tv"; genreId: string; page: string }
    >({
      query: ({ kind, genreId, page }) =>
        `/discover/${kind}?with_genres=${genreId}&language=${getLanguage()}&page=${page}&sort_by=popularity.desc`,
    }),
    getMovieRecommendations: builder.query<IMedia, string>({
      query: (id: string) =>
        `/movie/${id}/recommendations?language=${getLanguage()}`,
    }),
    getTvRecommendations: builder.query<IMedia, string>({
      query: (id: string) =>
        `/tv/${id}/recommendations?language=${getLanguage()}`,
    }),
    getMovieCredits: builder.query<Credits, string>({
      query: (id: string) => `/movie/${id}/credits?language=${getLanguage()}`,
    }),
    getTvCredits: builder.query<Credits, string>({
      query: (id: string) => `/tv/${id}/credits?language=${getLanguage()}`,
    }),
    getPerson: builder.query<PersonDetails, string>({
      query: (id: string) => `/person/${id}?language=${getLanguage()}`,
    }),
    getPersonCredits: builder.query<PersonCredits, string>({
      query: (id: string) =>
        `/person/${id}/combined_credits?language=${getLanguage()}`,
    }),
    getMovieExternalIds: builder.query<{ imdb_id: string | null }, string>({
      query: (id: string) => `/movie/${id}/external_ids`,
    }),
    getTvExternalIds: builder.query<{ imdb_id: string | null }, string>({
      query: (id: string) => `/tv/${id}/external_ids`,
    }),
  }),
});

export const {
  useGetTrendingQuery,
  useGetMovieByIdQuery,
  useGetMovieVideosQuery,
  useGetTvByIdQuery,
  useGetTvVideosQuery,
  useGetSearchMovieQuery,
  useGetSearchTvQuery,
  useGetSeasonDetailsQuery,
  useGetMovieListQuery,
  useGetTvListQuery,
  useGetGenresQuery,
  useDiscoverByGenreQuery,
  useGetMovieRecommendationsQuery,
  useGetTvRecommendationsQuery,
  useGetMovieCreditsQuery,
  useGetTvCreditsQuery,
  useGetPersonQuery,
  useGetPersonCreditsQuery,
  useGetMovieExternalIdsQuery,
  useGetTvExternalIdsQuery,
} = homeApi;
