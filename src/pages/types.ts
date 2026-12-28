// ─── Примитивы ───────────────────────────────────────────────

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Collection {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

// ─── Списки (trending / search) ──────────────────────────────

export interface IMediaItem {
  adult: boolean;
  backdrop_path: string | null;
  genre_ids: number[];
  id: number;
  media_type?: "movie" | "tv";   // в /search/movie и /search/tv отсутствует
  original_language: string;
  original_title?: string;       // фильмы
  original_name?: string;        // ТВ
  overview: string;
  popularity: number;
  poster_path: string | null;
  release_date?: string;         // фильмы
  first_air_date?: string;       // ТВ
  softcore?: boolean;
  title?: string;                // фильмы
  name?: string;                 // ТВ
  video: boolean;
  vote_average: number;
  vote_count: number;
}

export interface IMedia {
  page: number;
  results: IMediaItem[];
  total_pages: number;
  total_results: number;
}

// ─── Детали ──────────────────────────────────────────────────

export interface MediaBase {
  id: number;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genres: Genre[];
  original_language: string;
  tagline: string | null;
  status: string;
  homepage: string | null;
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
}

export interface MovieDetails extends MediaBase {
  adult: boolean;
  belongs_to_collection: Collection | null;
  budget: number;
  imdb_id: string | null;
  origin_country: string[];
  original_title: string;
  release_date: string;
  revenue: number;
  runtime: number | null;
  softcore?: boolean;
  title: string;
  video: boolean;
}

export interface TvDetails extends MediaBase {
  adult: boolean;
  created_by: { id: number; name: string }[];
  episode_run_time: number[];
  first_air_date: string;
  in_production: boolean;
  languages: string[];
  last_air_date: string | null;
  name: string;
  networks: ProductionCompany[];
  number_of_episodes: number;
  number_of_seasons: number;
  origin_country: string[];
  original_name: string;
  seasons: {
    air_date: string | null;
    episode_count: number;
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    season_number: number;
    vote_average: number;
  }[];
  type: string;
}

// ─── Видео ───────────────────────────────────────────────────

export interface MediaVideoDetails {
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
  id: string;
}

export interface IMediaVideo {
  id: number;
  results: MediaVideoDetails[];
}

export interface Episode {
  air_date: string | null;
  episode_number: number;
  episode_type: string;
  id: number;
  name: string;
  overview: string;
  production_code: string;
  runtime: number | null;
  season_number: number;
  show_id: number;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
  crew: {
    department: string;
    job: string;
    credit_id: string;
    adult: boolean;
    gender: number;
    id: number;
    known_for_department: string;
    name: string;
    original_name: string;
    popularity: number;
    profile_path: string | null;
  }[];
  guest_stars: {
    character: string;
    credit_id: string;
    order: number;
    adult: boolean;
    gender: number;
    id: number;
    known_for_department: string;
    name: string;
    original_name: string;
    popularity: number;
    profile_path: string | null;
  }[];
}

export interface SeasonDetails {
  _id: string;
  air_date: string | null;
  episodes: Episode[];
  name: string;
  overview: string;
  id: number;
  poster_path: string | null;
  season_number: number;
  vote_average: number;
}

export interface CastMember {
  adult: boolean;
  cast_id: number;
  character: string;
  credit_id: string;
  gender: number;
  id: number;
  known_for_department: string;
  name: string;
  order: number;
  original_name: string;
  popularity: number;
  profile_path: string | null;
}
export interface CrewMember {
  adult: boolean;
  credit_id: string;
  department: string;
  gender: number;
  id: number;
  job: string;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
}



export interface Credits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

export interface PersonKnownFor {
  adult: boolean;
  backdrop_path: string | null;
  genre_ids: number[];
  id: number;
  media_type: "movie" | "tv";
  original_language: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  popularity: number;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  title?: string;
  name?: string;
  video: boolean;
  vote_average: number;
  vote_count: number;
}

export interface PersonDetails {
  adult: boolean;
  also_known_as: string[];
  biography: string;
  birthday: string | null;
  deathday: string | null;
  gender: number;
  homepage: string | null;
  id: number;
  imdb_id: string | null;
  known_for_department: string;
  name: string;
  place_of_birth: string | null;
  popularity: number;
  profile_path: string | null;
}

export interface PersonCredits {
  id: number;
  cast: PersonKnownFor[];
}

