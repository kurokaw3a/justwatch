import { BrowserRouter } from "react-router";
import "./App.css";
import { Main } from "./routes/Main";
import { ErrorBoundary } from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Main />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
