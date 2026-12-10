"use client";
import { useSyncExternalStore } from "react";

// The visitor's own clock, like a live status light. Between midnight and 4am it turns amber:
// late hours are one of the warning signs in Owlbrake's tilt score.
function subscribe(cb: () => void) {
  const t = setInterval(cb, 20_000);
  return () => clearInterval(t);
}
const minuteNow = () => Math.floor(Date.now() / 60_000);

export function LocalTime() {
  const minute = useSyncExternalStore(subscribe, minuteNow, () => null);
  if (minute === null) return <span className="clock" aria-hidden="true" />;
  const d = new Date(minute * 60_000);
  const late = d.getHours() < 4;
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <span className={`clock ${late ? "late" : ""}`} title="Your local time">
      <span className="dot" />
      Your time <b>{time}</b>
      <span className="clock-note">{late ? "tilt hours" : "calm hours"}</span>
    </span>
  );
}
