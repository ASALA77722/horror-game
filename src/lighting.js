export function lampLevel(time, phase = 0, flicker = true) {
  if (!flicker) return 1;
  const cycle = ((time + phase) % 6.4 + 6.4) % 6.4;
  if (cycle > 2.55 && cycle < 3.25) {
    const pulse = cycle - 2.55;
    if (pulse < .08 || (pulse > .18 && pulse < .25) || (pulse > .34 && pulse < .48)) return .10;
    if (pulse > .52 && pulse < .59) return .34;
    return .91;
  }
  return .86 + Math.sin(time * 3.2 + phase) * .055 + Math.sin(time * 11.3 + phase * 2) * .025;
}

export function lampSelection(player, lamps, roomLights, maximum = 6) {
  const entries = [...lamps.map(lamp => ({ kind: 'lamp', lamp, distance: Math.hypot(player.x - lamp.x, player.z - lamp.z) })), ...roomLights.map(room => ({ kind: 'room', lamp: room, distance: Math.hypot(player.x - room.x, player.z - room.z) }))];
  entries.sort((a, b) => a.distance - b.distance);
  const active = new Set();
  let count = 0;
  for (const entry of entries) {
    const { kind, lamp, distance } = entry;
    const radius = kind === 'lamp' ? lamp.range : 6.5;
    if (distance <= radius && (kind === 'lamp' || lamp.zone === player.zone || distance < 5.5) && count < maximum) {
      active.add(lamp); count++;
    }
  }
  return active;
}
