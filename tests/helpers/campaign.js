// Headless campaign simulator used by the balance tests.
// It drives the real combat, dungeon, citadel and progression modules with the
// same per-frame order as js/main.js (player move -> attacks -> enemies -> death),
// so balance numbers measured here are the numbers a player experiences.
import { strike, telegraph, distance } from '../../js/combat.js';
import { startDodge, dodge } from '../../js/systems.js';
import { generateVault, populateVault, constrain, roomAt, walkable } from '../../js/dungeon.js';
import { makeCitadel, hydrateCitadel } from '../../js/citadel.js';
import { hydrateInventory, equippedWeapon, weaponStats, rewardGuardian, evolveWeapon, craft, useBroth } from '../../js/progression.js';
import { WEAPONS, EVOLUTIONS } from '../../js/data/content.js';
import { PLAYER } from '../../js/data/content.js';

// Seeded PRNG so every run is reproducible.
export function rng(seed) {
  let n = seed >>> 0;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Play styles. reaction: seconds before reacting to a telegraph; read: chance the
// telegraph is noticed at all; defence: what the bot does once it notices.
export const STYLES = {
  novice: { reaction: 0.4, read: 0.25, defence: 'dodge', reserve: 0, healAt: 30 },
  average: { reaction: 0.25, read: 0.6, defence: 'dodge', reserve: 25, healAt: 40 },
  skilled: { reaction: 0.15, read: 0.92, defence: 'parry', reserve: 25, healAt: 40 }
};

export function newRun({ style = 'average', branch = 'gale', seed = 1, broths = 0 } = {}) {
  const inventory = hydrateInventory();
  inventory.items.sunroot_broth = broths;
  return {
    style: STYLES[style], styleName: style, branch, random: rng(seed), time: 0,
    player: { x: 0, z: 4, hp: PLAYER.maxHp, maxHp: PLAYER.maxHp, stamina: 100, invuln: 0, dodgeTime: 0 },
    inventory, outcomes: {}, coins: 0, deaths: 0, damageTaken: 0, healsUsed: 0, kills: [], log: []
  };
}

function tryEvolve(run) {
  const inv = run.inventory, w = equippedWeapon(inv), next = WEAPONS[w.id].branches;
  if (run.branch === 'none') return;
  const pick = next.find(id => run.branch === 'gale' ? /gale|storm/.test(id) : /root|thorn/.test(id)) || next[0];
  if (pick && evolveWeapon(inv, inv.weapons.indexOf(w), pick).ok) run.log.push(`${run.time.toFixed(1)}s evolved to ${pick}`);
}

function heal(run) {
  const p = run.player, inv = run.inventory;
  if (p.hp > run.style.healAt) return;
  if (!inv.items.sunroot_broth) craft(inv, 'healing_broth'); // crafting is available from the pause-free inventory
  if (useBroth(inv, p, run.time)) run.healsUsed++;
}

// Fight through one dungeon. Returns once every guardian is defeated (or a hard time cap is hit).
export function playDungeon(run, region, { dt = 1 / 60, cap = 900 } = {}) {
  let progress = region === 'citadel' ? hydrateCitadel() : { defeated: [], taken: [], visited: [] };
  const enter = () => {
    const c = region === 'citadel' ? makeCitadel(progress) : null;
    const vault = c?.vault || generateVault(173);
    return { vault, enemies: (c || populateVault(vault, progress)).enemies };
  };
  let d = enter(), attackLock = 0, reactAt = null, watched = 0, guardUntil = 0, wasAlive = null;
  const start = run.time, p = run.player;
  const placeAtRoom = room => { p.x = room.x; p.z = room.z + (room.d - 1) / 2 - 0.5; };
  while (run.time - start < cap) {
    const target = d.enemies.find(e => e.alive);
    if (!target) break;
    const room = d.vault.rooms[target.room];
    if (roomAt(d.vault, p) !== target.room) { placeAtRoom(room); reactAt = null; }
    if (wasAlive !== target) { wasAlive = target; target.fightStart = run.time; target.hpStart = p.hp; }
    run.time += dt;
    attackLock = Math.max(0, attackLock - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    const s = run.style, dist = distance(p, target), ox = p.x, oz = p.z;
    // Read the telegraph.
    if (target.windup > 0 && !(watched > 0)) reactAt = run.random() < s.read ? run.time + s.reaction : null;
    watched = target.windup;
    let guard = false, wantDodge = false, mx = 0, mz = 0;
    const away = [(p.x - target.x) / (dist || 1), (p.z - target.z) / (dist || 1)];
    if (reactAt !== null && run.time >= reactAt && target.windup > 0) {
      if (s.defence === 'parry' && p.stamina >= 15 && target.windup <= 0.15) { guard = true; guardUntil = run.time + 0.2; reactAt = null; }
      else if (s.defence !== 'parry' || p.stamina < 15) { wantDodge = true; reactAt = null; }
    }
    if (run.time < guardUntil) guard = true;
    if (!guard && !wantDodge && dist > 2.2) { mx = -away[0]; mz = -away[1]; }
    // Player movement and dodge (mirrors main.js step()).
    if (wantDodge) {
      // Dodge back if there is floor behind, otherwise sidestep (what a player does against a wall).
      const dirs = [away, [-away[1], away[0]], [away[1], -away[0]]];
      const dir = dirs.find(([x, z]) => walkable(d.vault, p.x + x * 2.4, p.z + z * 2.4) && walkable(d.vault, p.x + x * 1.2, p.z + z * 1.2)) || away;
      startDodge(p, dir[0], dir[1]);
    }
    if (!dodge(p, 0, 0, dt)) {
      p.x += mx * 4.2 * dt; p.z += mz * 4.2 * dt;
      p.stamina = Math.min(100, p.stamina + (guard ? 0 : PLAYER.staminaRegen) * dt);
    }
    constrain(d.vault, p, ox, oz);
    p.guardAge = guard ? (p.blocking ? (p.guardAge || 0) + dt : 0) : 0;
    p.blocking = guard;
    if (!guard && attackLock === 0 && distance(p, target) <= 2.6 && p.stamina - 8 >= s.reserve) {
      attackLock = 0.42;
      const r = strike(p, d.enemies.filter(e => e.room === roomAt(d.vault, p)), equippedWeapon(run.inventory).id, weaponStats(equippedWeapon(run.inventory)).attack, run.time, false, target);
      if (r.kind === 'kill') {
        run.coins += 12;
        rewardGuardian(run.inventory, r.enemy);
        run.kills.push({ region, id: r.enemy.id, kind: r.enemy.kind || 'guardian', seconds: +(run.time - r.enemy.fightStart).toFixed(2), hpLost: r.enemy.hpStart - p.hp, weapon: equippedWeapon(run.inventory).id });
        tryEvolve(run);
      }
    }
    for (const e of d.enemies) {
      if (!e.alive || e.room !== roomAt(d.vault, p)) continue;
      const before = p.hp, ex = e.x, ez = e.z;
      const outcome = telegraph(e, p, dt);
      if (outcome) run.outcomes[outcome] = (run.outcomes[outcome] || 0) + 1;
      run.damageTaken += before - p.hp;
      constrain(d.vault, e, ex, ez);
    }
    heal(run);
    if (p.hp <= 0) {
      run.deaths++; run.coins = Math.max(0, run.coins - 10);
      p.hp = p.maxHp; p.invuln = 1; p.dodgeTime = 0;
      progress = { ...progress, defeated: d.enemies.filter(e => !e.alive).map(e => e.id) };
      d = enter(); wasAlive = null;
    }
  }
  return run;
}

// Full combat campaign: Memory Vault, then the Clockwork Citadel.
// One forest visit gathers 3 fiber per renewable site; players can repeat it freely between dungeons.
export function forestTrip(run, visits = 2) { run.inventory.materials.fiber += 3 * visits; }

export function playCampaign(opts) {
  const run = newRun(opts);
  playDungeon(run, 'vault');
  if (opts?.prepare !== false) forestTrip(run);
  run.afterVault = { weapon: equippedWeapon(run.inventory).id, hp: run.player.hp, deaths: run.deaths, time: run.time };
  if (opts?.restBetween !== false) run.player.hp = run.player.maxHp;
  tryEvolve(run);
  playDungeon(run, 'citadel');
  run.weapon = equippedWeapon(run.inventory).id;
  return run;
}

export const evolutionXP = id => EVOLUTIONS[id].xp;
