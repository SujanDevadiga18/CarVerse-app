import { useEffect } from "react";

export default function ScrollToTop({ dependency }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [dependency]);

  return null;
}
