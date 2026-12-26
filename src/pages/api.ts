import { baseApi } from "../api/baseApi";
import type { IMedia, IMediaVideo, MovieDetails, SeasonDetails } from "./types";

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
    getSeasonDetails: builder.query<SeasonDetails, { tvId: string; seasonNumber: string }>({
      query: ({ tvId, seasonNumber }) =>
        `/tv/${tvId}/season/${seasonNumber}?language=${getLanguage()}`,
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
} = homeApi;
