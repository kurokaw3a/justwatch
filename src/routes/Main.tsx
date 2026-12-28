import { lazy } from "react";
import { Route, Routes } from "react-router";
import { MainLayout } from "../layout/Main";

const HomePage = lazy(() =>
  import("../pages/Home").then((m) => ({ default: m.HomePage })),
);
const OverviewPage = lazy(() =>
  import("../pages/Overview").then((m) => ({ default: m.OverviewPage })),
);
const SeasonPage = lazy(() =>
  import("../pages/SeasonPage").then((m) => ({ default: m.SeasonPage })),
);
const MediaListPage = lazy(() =>
  import("../pages/MediaList").then((m) => ({ default: m.MediaListPage })),
);
const GenresPage = lazy(() =>
  import("../pages/Genres").then((m) => ({ default: m.GenresPage })),
);
const GenrePage = lazy(() =>
  import("../pages/Genre").then((m) => ({ default: m.GenrePage })),
);
const PersonPage = lazy(() =>
  import("../pages/PersonPage").then((m) => ({ default: m.PersonPage })),
);
const WatchlistPage = lazy(() =>
  import("../pages/Watchlist").then((m) => ({ default: m.WatchlistPage })),
);

export const Main = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="movies" element={<MediaListPage kind="movie" />} />
        <Route path="tv" element={<MediaListPage kind="tv" />} />
        <Route
          path="movies/:id/:title?"
          element={<OverviewPage tv={false} />}
        />
        <Route path="tv/:id/:title?" element={<OverviewPage tv />} />
        <Route path="tv/:id/season/:seasonNumber" element={<SeasonPage />} />
        <Route path="genres" element={<GenresPage />} />
        <Route path="genres/:kind/:genreId" element={<GenrePage />} />
        <Route path="person/:id" element={<PersonPage />} />
        <Route path="watchlist" element={<WatchlistPage />} />
      </Route>
    </Routes>
  );
};
