import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 py-20 px-4 text-center">
          <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 text-2xl">
            !
          </div>
          <h1 className="text-white text-xl sm:text-2xl font-semibold">
            Что-то пошло не так
          </h1>
          <p className="text-white/60 text-sm sm:text-base max-w-md">
            Произошла ошибка при отображении страницы. Попробуйте перезагрузить
            или вернуться на главную.
          </p>
          {this.state.error !== null && (
            <p className="text-white/30 text-xs font-mono max-w-md break-words">
              {this.state.error.message}
            </p>
          )}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="text-black bg-yellow-400 hover:bg-yellow-300 font-semibold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              Перезагрузить
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = "/";
              }}
              className="text-white bg-zinc-800 hover:bg-zinc-700 font-semibold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              На главную
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}