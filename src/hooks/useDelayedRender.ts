import { useEffect, useState } from "react";

export const useDelayedValue = <T,>(value: T, delay: number): T => {
  const [delayed, setDelayed] = useState<T>(value);

  useEffect(() => {
    const t = setTimeout(() => {
      setDelayed(value);
    }, delay);
    return () => {
      clearTimeout(t);
    };
  }, [value, delay]);

  return delayed;
};