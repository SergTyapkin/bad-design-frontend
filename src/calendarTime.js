export const HOUR = 3_600_000
export const MINUTE = 60_000

export function timeParts(milliseconds) {
  const absolute = Math.abs(milliseconds)
  return {
    sign: milliseconds < 0 ? '−' : '',
    hours: Math.floor(absolute / HOUR),
    minutes: Math.floor(absolute / MINUTE) % 60,
    seconds: Math.floor(absolute / 1000) % 60,
    millis: absolute % 1000,
  }
}

export function clockTime(milliseconds) {
  const { sign, hours, minutes, seconds, millis } = timeParts(milliseconds)
  const clock = [hours, minutes, seconds].map(part => String(part).padStart(2, '0')).join(':')
  return sign + clock + '.' + String(millis).padStart(3, '0')
}
