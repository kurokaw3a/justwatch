import { useEffect, useState } from "react";
import {
  getContinueList,
  type ContinueItem,
} from "../utils/continueWatching";

export const useContinueWatching = (): ContinueItem[] => {
  const [list, setList] = useState<ContinueItem[]>(() => getContinueList());

  useEffect(() => {
    const onChange = () => {
      setList(getContinueList());
    };
    window.addEventListener("continue-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("continue-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return list;
};