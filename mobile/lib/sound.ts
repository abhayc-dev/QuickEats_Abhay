import { createAudioPlayer, type AudioPlayer } from "expo-audio";

// Created once and kept alive for the app's lifetime (same pattern as
// lib/socket.ts). createAudioPlayer has to load/decode the file before it
// can actually produce sound — if we create a fresh player on the
// order-placed screen itself, that load happens right as we most need it to
// be instant, so instead we preload this once at app startup (see
// _layout.tsx) and just seekTo(0) + play() on the already-loaded instance.
let orderSuccessPlayer: AudioPlayer | null = null;

export function getOrderSuccessPlayer(): AudioPlayer {
  if (!orderSuccessPlayer) {
    orderSuccessPlayer = createAudioPlayer(require("../assets/order-success.mp3"));
    orderSuccessPlayer.volume = 1.0;
  }
  return orderSuccessPlayer;
}

export function playOrderSuccessSound() {
  try {
    const player = getOrderSuccessPlayer();
    player.seekTo(0);
    player.play();
  } catch {
    // Non-fatal — a missed sound shouldn't block the confirmation screen.
  }
}
