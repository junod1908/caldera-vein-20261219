import { text, circle, seeded } from './draw-primitives.js';
import { PALETTE as P } from './palette-poster.js';
export function createFeedback(seed) {
  const rng = seeded(seed);
  return {
    trauma: 0, particles: [], pops: [],
    fire(tier, label, x = 760, y = 360) {
      const count = tier === 'large' ? 32 : 12;
      this.trauma = Math.min(1, this.trauma + (tier === 'large' ? 0.7 : 0.3));
      this.pops.push({ label, x, y, age: 0, life: 2.8 });
      for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: (rng() - 0.5) * 240, vy: (rng() - 0.7) * 200, age: 0, life: 0.5 + rng() });
    },
    update(dt) {
      this.trauma = Math.max(0, this.trauma - dt * 1.4);
      for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 100 * dt; p.age += dt; }
      for (const p of this.pops) p.age += dt;
      this.particles = this.particles.filter(p => p.age < p.life);
      this.pops = this.pops.filter(p => p.age < p.life);
    },
    draw(ctx, state) {
      for (const p of this.particles) {
        ctx.globalAlpha = 1 - p.age / p.life;
        circle(ctx, p.x, p.y, state.reducedMotion ? 2 : 3, P.gold);
      }
      for (const p of this.pops) {
        ctx.globalAlpha = Math.min(1, (p.life - p.age) * 2);
        const rise = state.reducedMotion ? 0 : 42 * (1 - Math.exp(-p.age * 2));
        text(ctx, p.label, p.x, p.y - rise, 27, P.gold, 900, 'center');
      }
      ctx.globalAlpha = 1;
    }
  };
}
