import type { Vector2D } from '../utils/math';
import { scale, normalize } from '../utils/math';

export function steer(current: Vector2D, desired: Vector2D, maxForce: number): Vector2D {
  const s = { x: desired.x - current.x, y: desired.y - current.y };
  const mag = Math.sqrt(s.x * s.x + s.y * s.y);
  if (mag > maxForce) {
    return { x: (s.x / mag) * maxForce, y: (s.y / mag) * maxForce };
  }
  return s;
}

export function flee(position: Vector2D, threat: Vector2D, maxSpeed: number, fleeRadius: number): Vector2D | null {
  const dx = position.x - threat.x;
  const dy = position.y - threat.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > fleeRadius) return null;
  const desired = normalize({ x: dx, y: dy });
  const strength = (1 - dist / fleeRadius) * maxSpeed;
  return scale(desired, strength);
}
