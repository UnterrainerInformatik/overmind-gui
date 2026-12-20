/**
 * Colours of the kiosk volume sliders (stream cards, balance panel, the audio
 * bar's volume menu). A fixed accent so the slider stands out from its card:
 * the theme's primary is nearly the card's own tone (changes
 * `audio-card-volume-contrast`, D1, and `kiosk-overview-room-for-audio-bar`,
 * D4). One dark theme only (`design-tokens-and-readability`, D3).
 *
 * @returns {{ color: string, trackColor: string }}
 */
export function volumeSliderColors () {
  return { color: '#4FC3F7', trackColor: 'rgba(255,255,255,0.35)' } // tokens-allow: specified slider colours (kiosk-audio-bar)
}
