import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/**
 * The Kharche UI sound set — three tiny synthesized WAVs, played quietly.
 * open: warm two-note welcome when the app lands on the tabs.
 * pop:  soft pop when an entry is saved.
 * chime: bright ding when a lending is settled.
 */
export type UiSound = 'open' | 'pop' | 'chime';

const SOURCES: Record<UiSound, number> = {
  open: require('../../assets/sounds/open.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  chime: require('../../assets/sounds/chime.wav'),
};

/** Deliberately quiet — sounds season the interaction, they never announce it. */
const VOLUMES: Record<UiSound, number> = { open: 0.35, pop: 0.5, chime: 0.4 };

let configured = false;
const players = new Map<UiSound, AudioPlayer>();

function getPlayer(name: UiSound): AudioPlayer {
  let player = players.get(name);
  if (!player) {
    player = createAudioPlayer(SOURCES[name]);
    players.set(name, player);
  }
  return player;
}

/**
 * Fire-and-forget UI sound. Respects the iOS silent switch (playsInSilentMode
 * stays false) and mixes with the user's music instead of pausing it.
 * Fails silent — audio must never break a flow.
 */
export function playSound(name: UiSound): void {
  try {
    if (!configured) {
      configured = true;
      void setAudioModeAsync({
        playsInSilentMode: false,
        interruptionMode: 'mixWithOthers',
      }).catch(() => {});
    }
    const player = getPlayer(name);
    player.volume = VOLUMES[name];
    void player.seekTo(0);
    player.play();
  } catch {
    // Sound is garnish — never let it throw into a user flow.
  }
}
