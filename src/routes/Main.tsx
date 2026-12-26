import { Route, Routes } from "react-router";
import { MainLayout } from "../layout/Main";
import { HomePage } from "../pages/Home";
import { OverviewPage } from "../pages/Overview";
import { SeasonPage } from "../pages/SeasonPage";

export const Main = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="movies/:id/:title?" element={<OverviewPage tv={false} />} />
        <Route path="tv/:id/:title?" element={<OverviewPage tv />} />
        <Route
          path="tv/:id/season/:seasonNumber"
          element={<SeasonPage />}
        />
      </Route>
    </Routes>
  );
};