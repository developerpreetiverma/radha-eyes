// The characters the picture is typed with, from light to heavy. Their names are in here too.
export const RAMP = ['.', ':', '-', '+', 'o', '*', '&', '#', 'रा', 'धे', 'कृ', 'ष्ण', '%', '@']
export const CELL = 64
export function glyphSheet() {
  const c = document.createElement('canvas'); c.width = CELL * RAMP.length; c.height = CELL
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
  RAMP.forEach((s, i) => { g.font = `700 ${s.charCodeAt(0) > 200 ? 46 : 60}px "Menlo", "Noto Sans Devanagari", "Kohinoor Devanagari", monospace`; g.fillText(s, CELL * (i + 0.5), CELL * 0.53, CELL * 0.98) })
  return c
}
