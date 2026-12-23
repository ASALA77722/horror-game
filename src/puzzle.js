export const CLOCK_OPTIONS = [[12,0],[13,0],[14,0],[15,0],[16,0],[17,42]];
export const CLOCK_TARGET = [17,42];
export function nextClock(hour,minute) { const index=CLOCK_OPTIONS.findIndex(([h,m])=>h===hour&&m===minute);return CLOCK_OPTIONS[(index+1)%CLOCK_OPTIONS.length]; }
export function clockSolved(clock) { return clock.hour===clock.targetHour&&clock.minute===clock.targetMinute; }
export function allClocksSolved(clocks) { return clocks.length===5&&clocks.every(clockSolved); }
