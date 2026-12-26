import { Route, Routes } from "react-router";
import { MainLayout } from "../layout/Main";
import { HomePage } from "../pages/Home";
import { OverviewPage } from "../pages/Overview";
import { SeasonPage } from "../pages/SeasonPage";
import { MediaListPage } from "../pages/MediaList";
import { GenresPage } from "../pages/Genres";
import { GenrePage } from "../pages/Genre";
import { WatchlistPage } from "../pages/Watchlist";
import { PersonPage } from "../pages/PersonPage";

export const Main = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="movies" element={<MediaListPage kind="movie" />} />
        <Route path="tv" element={<MediaListPage kind="tv" />} />
        <Route path="genres" element={<GenresPage />} />
        <Route path="genres/:kind/:genreId" element={<GenrePage />} />
        <Route
          path="movies/:id/:title?"
          element={<OverviewPage tv={false} />}
        />
        <Route path="tv/:id/:title?" element={<OverviewPage tv />} />
        <Route path="tv/:id/season/:seasonNumber" element={<SeasonPage />} />
        <Route path="watchlist" element={<WatchlistPage />} />
        <Route path="person/:id" element={<PersonPage />} />
      </Route>
    </Routes>
  );
};
