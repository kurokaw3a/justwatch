import { useEffect, useRef, useState } from "react";

const IMG_BASE = "https://image.tmdb.org/t/p";

export const BackdropLayer = ({ path }: { path: string | null }) => {
  const [current, setCurrent] = useState<string | null>(path);
  const [previous, setPrevious] = useState<string | null>(null);
  const prevRef = useRef<string | null>(path);

  useEffect(() => {
    if (path !== prevRef.current) {
      setPrevious(prevRef.current);
      setCurrent(path);
      prevRef.current = path;
      const t = setTimeout(() => {
        setPrevious(null);
      }, 600);
      return () => {
        clearTimeout(t);
      };
    }
  }, [path]);

  return (
    <>
      {previous && (
        <div
          style={{
            backgroundImage: `url('${IMG_BASE}/w1920_and_h1080_multi_faces/${previous}')`,
          }}
          className="fixed inset-0 -z-1 bg-cover bg-center"
        />
      )}
      {current && (
        <div
          key={current}
          style={{
            backgroundImage: `url('${IMG_BASE}/w1920_and_h1080_multi_faces/${current}')`,
          }}
          className="fixed inset-0 -z-1 bg-cover bg-center animate-[fade-in_0.6s_ease-out]"
        />
      )}
      <div className="fixed inset-0 -z-1 bg-black/35" />
    </>
  );
};