// RIDING — map spots that ride on a moving platform or a hanging plank: spawns and pumpkin patches. The map
// places them on the piece where it starts (a moving platform at the start of its trip, a plank level); in a
// game they go wherever that piece has gone, tipped with a plank.
//   ridingAt(map, spot, poseOf)  where a spot is now: the spot itself (the same object) if it's on a
//                                platform or nothing, null if its plank has fallen off the map
//   gamePoses(game)              poseOf for the game being played (the pieces' bodies)
//   snapshotPoses(snap)          poseOf for a snapshot (what guests and the renderer have)
import { floorUnder } from '../maps/mapData.js'

const floors = new WeakMap()   // spot → the piece under it (a map's spots never change once it's playable)
function floorOf(map, spot) {
  if (!floors.has(spot)) floors.set(spot, floorUnder(map, spot))
  return floors.get(spot)
}

// poseOf(kind, index): where that piece is now, { x, y, angle } (its middle), or null if it's gone
export function ridingAt(map, spot, poseOf) {
  const floor = floorOf(map, spot)
  if (!floor || floor.kind === 'platforms') return spot
  const pose = poseOf(floor.kind, floor.index)
  if (!pose) return null
  const dx = spot.x - floor.piece.x, dy = spot.y - floor.piece.y, c = Math.cos(pose.angle), s = Math.sin(pose.angle)
  return { x: pose.x + dx * c - dy * s, y: pose.y + dx * s + dy * c }
}

export const gamePoses = game => (kind, index) => {
  if (kind === 'movers') {
    const m = game.movers?.[index]
    return m ? { ...xy(m.body.getPosition()), angle: 0 } : null
  }
  const plank = game.planks?.[index]
  return plank && !plank.gone ? { ...xy(plank.body.getPosition()), angle: plank.body.getAngle() } : null
}

export const snapshotPoses = snap => (kind, index) => {
  if (kind === 'movers') {
    const m = snap.movers?.[index]
    return m ? { x: m.x, y: m.y, angle: 0 } : null
  }
  const plank = (snap.planks || []).find(p => p.id === index)   // (gone ones aren't in it)
  return plank ? { x: plank.x, y: plank.y, angle: plank.angle } : null
}

const xy = v => ({ x: v.x, y: v.y })
