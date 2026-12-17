import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function usePageExit() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  function go(to) {
    if (leaving) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      navigate(to);
      return;
    }

    setLeaving(true);
    setTimeout(() => navigate(to), 220);
  }

  return { leaving, go };
}