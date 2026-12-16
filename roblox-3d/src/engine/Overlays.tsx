import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import type { ShotCtx } from "./types";

const font = "Inter, 'Arial Black', Arial, sans-serif, 'Noto Color Emoji'";

/** Generic gold coin icon for in-game currency. */
export const Coin: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: "radial-gradient(circle at 35% 30%, #c9ffd9, #2fbf71 45%, #13703d 100%)",
      border: `${size * 0.07}px solid #0d5a2f`,
      boxShadow: "0 6px 0 rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font,
      fontWeight: 900,
      fontSize: size * 0.42,
      color: "#0d4a27",
    }}
  >
    $
  </div>
);

/** Currency counter pill in the top area, counting from `from` to `to`. */
export const CurrencyCounter: React.FC<{
  ctx: ShotCtx;
  from: number;
  to: number;
  label?: string;
  color?: string;
  top?: number;
  countStart?: number;
  countEnd?: number;
  cents?: boolean;
}> = ({ ctx, from, to, label, color = "#ffffff", top = 260, countStart = 0.1, countEnd = 0.6, cents = false }) => {
  const appear = spring({ frame: ctx.frame, fps: ctx.fps, config: { damping: 14 } });
  const v = interpolate(ctx.t, [countStart, countEnd], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          transform: `scale(${appear})`,
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "18px 40px 18px 22px",
          borderRadius: 999,
          background: "rgba(10,12,20,0.78)",
          border: "4px solid rgba(255,255,255,0.18)",
        }}
      >
        <Coin />
        <div style={{ fontFamily: font, fontWeight: 900, fontSize: 84, color }}>
          {cents ? v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("en-US")}
        </div>
      </div>
      {label ? (
        <div
          style={{
            position: "absolute",
            top: top + 150,
            fontFamily: font,
            fontWeight: 800,
            fontSize: 44,
            color: "#cfd6ff",
            opacity: appear,
          }}
        >
          {label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** In-game clock HUD ticking to midnight. */
export const ClockHud: React.FC<{ ctx: ShotCtx; midnightAt?: number }> = ({ ctx, midnightAt = 0.7 }) => {
  const isMidnight = ctx.t >= midnightAt;
  const minutes = Math.floor(interpolate(ctx.t, [0, midnightAt], [52, 59.99], { extrapolateRight: "clamp" }));
  const text = isMidnight ? "12:00 AM" : `11:${String(minutes).padStart(2, "0")} PM`;
  const shake = isMidnight ? Math.sin(ctx.time * 70) * 6 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 250,
          transform: `translateX(${shake}px)`,
          fontFamily: font,
          fontWeight: 900,
          fontSize: 96,
          padding: "14px 44px",
          borderRadius: 24,
          color: isMidnight ? "#ff3b3b" : "#ffffff",
          background: "rgba(0,0,0,0.7)",
          border: `4px solid ${isMidnight ? "#ff3b3b" : "rgba(255,255,255,0.2)"}`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Chat bubble above the scene, typed out. */
export const ChatBubble: React.FC<{ ctx: ShotCtx; name: string; text: string; nameColor?: string; top?: number; start?: number }> = ({
  ctx,
  name,
  text,
  nameColor = "#7fd1ff",
  top = 230,
  start = 0.2,
}) => {
  const p = interpolate(ctx.t, [start, Math.min(0.95, start + 0.55)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (ctx.t < start) return null;
  const chars = Array.from(text); // split by code point so emoji never get cut in half
  const shown = chars.slice(0, Math.ceil(chars.length * p)).join("");
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          maxWidth: 880,
          padding: "22px 34px",
          borderRadius: 26,
          background: "rgba(10,12,20,0.82)",
          fontFamily: font,
          fontSize: 46,
          fontWeight: 700,
          color: "white",
          lineHeight: 1.25,
        }}
      >
        <span style={{ color: nameColor, fontWeight: 900 }}>[{name}]: </span>
        {shown}
      </div>
    </AbsoluteFill>
  );
};

/** Full-screen account status panel (generic, not any real platform UI). */
export const BannedPanel: React.FC<{ ctx: ShotCtx; start?: number; title?: string; sub?: string }> = ({
  ctx,
  start = 0.25,
  title = "ACCOUNT BANNED",
  sub = "Duration: Permanent",
}) => {
  if (ctx.t < start) return null;
  const f = ctx.frame - Math.round(start * ctx.duration);
  const s = spring({ frame: f, fps: ctx.fps, config: { damping: 9, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.45 * s})` }}>
      <div
        style={{
          transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`,
          width: 860,
          padding: "50px 40px",
          borderRadius: 36,
          background: "#1a0b0d",
          border: "8px solid #ff2d2d",
          boxShadow: "0 0 80px rgba(255,0,0,0.6)",
          textAlign: "center",
          fontFamily: font,
          marginTop: -560,
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 900, color: "#ff2d2d" }}>{title}</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: "#ffd0d0", marginTop: 18 }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** White flash for impacts. */
export const Flash: React.FC<{ ctx: ShotCtx; at?: number }> = ({ ctx, at = 0 }) => {
  const f = ctx.frame - Math.round(at * ctx.duration);
  const o = interpolate(f, [0, 2, 10], [0, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "white", opacity: o }} />;
};

/** Big punchy label that pops in near the top, e.g. "DAY 5". */
export const BigLabel: React.FC<{ ctx: ShotCtx; text: string; color?: string; top?: number; start?: number }> = ({
  ctx,
  text,
  color = "#ffe14f",
  top = 300,
  start = 0,
}) => {
  const f = ctx.frame - Math.round(start * ctx.duration);
  if (f < 0) return null;
  const sc = interpolate(f, [0, 6, 10], [0.4, 1.12, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top,
          transform: `scale(${sc}) rotate(-3deg)`,
          fontFamily: font,
          fontWeight: 900,
          fontSize: 130,
          color,
          WebkitTextStroke: "10px #000",
          paintOrder: "stroke",
          textShadow: "0 10px 0 #000",
          letterSpacing: 2,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
