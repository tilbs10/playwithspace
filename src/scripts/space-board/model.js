// Space model for Play With Space.
// Everything is in metres and seconds. The goal being attacked is at the top (small y).
// A scene is attackers' instructions only. The defence reacts by rule, in fixed steps,
// so the same scene always gives the same frames and any moment can be scrubbed to.
(function (root) {
  const DT = 1 / 30;
  const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const sports = {
    basketball: {
      name: 'Basketball', w: 15, h: 14, px: 20, goal: [7.5, 1.575], finish: 0.9, run: 4.6, def: 4.5, ball: 10,
      gap: 1.1, free: 1.8, body: 0.75, sag: 0.2, far: 9, drive: 5.2, help: 3.1, fade: 0.8, disc: 11,
      att: ['1', '2', '3', '4', '5'],
      rule: 'Half court, five against five.',
    },
    soccer: {
      name: 'Soccer', w: 68, h: 52.5, px: 5, goal: [34, 0], finish: 12, run: 6.2, def: 6, ball: 20,
      gap: 2.6, free: 4.2, body: 1.4, sag: 0.24, far: 38, drive: 15, help: 9, fade: 1.6, disc: 9,
      att: ['6', '8', '10', '7', '9', '11', '3'],
      keeper: true,
      rule: 'Attacking half, seven attackers against seven defenders and a keeper.',
    },
    netball: {
      name: 'Netball', w: 15.25, h: 15.25, px: 20, goal: [7.625, 0], finish: 4.9, run: 4.4, def: 4.3, ball: 10,
      gap: 1.1, free: 1.5, body: 0.75, sag: 0.14, far: 9, drive: 0, help: 2.2, fade: 0.8, disc: 11,
      att: ['C', 'WA', 'GA', 'GS'], defs: ['C', 'WD', 'GD', 'GK'],
      still: true, // no running with the ball
      rule: 'Attacking end. Nobody runs with the ball, and only GS, GA, GD and GK may enter the circle.',
    },
  };

  // keep players where the rules allow them to be
  function legal(s, side, i, x, y) {
    x = clamp(x, 0.3, s.w - 0.3);
    y = Math.max(y, 0.3);
    if (s === sports.netball) {
      const label = (side === 'a' ? s.att : s.defs)[i];
      if (label === 'GS' || label === 'GK') y = Math.min(y, 10.1);
      if (label === 'C' || label === 'WA' || label === 'WD') {
        const dx = x - s.goal[0], dy = y - s.goal[1], d = hyp(dx, dy) || 0.01;
        if (d < 5.1) { x = s.goal[0] + dx / d * 5.1; y = s.goal[1] + dy / d * 5.1; }
      }
    }
    return [x, y];
  }

  const P = (x, y) => ({ x, y, vx: 0, vy: 0, tx: x, ty: y });

  function start(sport, scene) {
    const s = sports[sport];
    const a = scene.att.map(p => P(p[0], p[1]));
    const st = { sport, t: 0, a, d: [], holder: scene.ball || 0, flight: null, double: null, press: null, shot: false, done: false };
    st.seen = a.map(p => ({ x: p.x, y: p.y }));
    st.seenBall = { x: a[st.holder].x, y: a[st.holder].y };
    st.b = { x: st.seenBall.x, y: st.seenBall.y };
    st.d = a.map((p, i) => {
      if (scene.def && scene.def[i]) return P(...scene.def[i]);
      const t = mark(st, i); return P(...legal(s, 'd', i, t[0], t[1]));
    });
    if (s.keeper) st.d.push(P(s.goal[0], 1.5));
    return st;
  }

  // where defender i wants to be: goal side of their player, sagging towards the ball when it is far away
  function mark(st, i) {
    const s = sports[st.sport], m = st.seen[i], b = st.seenBall, g = s.goal;
    const gx = g[0] - m.x, gy = g[1] - m.y, gd = hyp(gx, gy) || 1;
    const on = i === st.holder && !st.flight;
    const gap = Math.min(on ? s.gap : s.gap * 1.25, gd * 0.6);
    let x = m.x + gx / gd * gap, y = m.y + gy / gd * gap;
    if (!on) {
      const k = s.sag * clamp(hyp(m.x - b.x, m.y - b.y) / s.far, 0, 1);
      x += (b.x * 0.55 + g[0] * 0.45 - x) * k; y += (b.y * 0.55 + g[1] * 0.45 - y) * k;
    }
    return [x, y];
  }

  function go(p, tx, ty, v, dt) {
    const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy);
    const want = Math.min(v, d * 5), k = 1 - Math.exp(-dt * 9);
    p.vx += ((d ? dx / d * want : 0) - p.vx) * k; p.vy += ((d ? dy / d * want : 0) - p.vy) * k;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }

  function pass(st, to) {
    if (st.flight || st.shot || to === st.holder) return false;
    st.flight = { from: st.holder, to }; st.double = null; st.press = null; st.going = false; return true;
  }

  function step(st, dt, react) {
    const s = sports[st.sport];
    st.t += dt;
    if (st.going && !st.flight && !st.shot) {
      const h = st.a[st.holder], g = s.goal, d = hyp(h.x - g[0], h.y - g[1]);
      if (d <= s.finish + 0.15 || s.still) { st.shot = true; st.going = false; h.tx = h.x; h.ty = h.y; }
      else { h.tx = g[0]; h.ty = g[1]; h.pace = 1.12; }
    }
    st.a.forEach((p, i) => {
      if (p.held) return;
      go(p, p.tx, p.ty, s.run * (p.pace || 1), dt);
      [p.x, p.y] = legal(s, 'a', i, p.x, p.y);
    });
    if (st.shot) {
      const dx = s.goal[0] - st.b.x, dy = s.goal[1] - st.b.y, d = hyp(dx, dy), m = s.ball * dt;
      if (d <= m) { st.b.x = s.goal[0]; st.b.y = s.goal[1]; st.done = true; } else { st.b.x += dx / d * m; st.b.y += dy / d * m; }
    } else if (st.flight) {
      const r = st.a[st.flight.to], to = meet(st, st.flight.to), dx = to.x - st.b.x, dy = to.y - st.b.y, d = hyp(dx, dy), m = s.ball * dt;
      if (hyp(r.x - st.b.x, r.y - st.b.y) <= m * 1.5) { st.holder = st.flight.to; st.flight = null; st.b.x = r.x; st.b.y = r.y; }
      else { st.b.x += dx / d * m; st.b.y += dy / d * m; }
    } else { const h = st.a[st.holder]; st.b.x = h.x; st.b.y = h.y; }
    // defenders see the world a moment late
    const k = 1 - Math.exp(-dt / 0.35);
    st.seen.forEach((m, i) => { m.x += (st.a[i].x - m.x) * k; m.y += (st.a[i].y - m.y) * k; });
    st.seenBall.x += (st.b.x - st.seenBall.x) * k; st.seenBall.y += (st.b.y - st.seenBall.y) * k;
    if (react === false) { st.d.forEach(p => { p.vx = p.vy = 0; }); return st; }

    const g = s.goal, c = st.a[st.holder], n = st.a.length;
    // a driver who gets close with their own defender beaten pulls in the nearest helper
    let helper = -1;
    if (!st.flight && s.drive) {
      const cd = hyp(c.x - g[0], c.y - g[1]), own = st.d[st.holder];
      if (cd < s.drive && (st.press !== null || hyp(own.x - g[0], own.y - g[1]) > cd - s.gap * 0.45)) {
        if (st.press === null) {
          let best = 1e9;
          for (let i = 0; i < n; i++) if (i !== st.holder) {
            const q = hyp(st.d[i].x - c.x, st.d[i].y - c.y);
            if (q < best) { best = q; st.press = i; }
          }
        }
        helper = st.press;
      } else st.press = null;
    }
    st.d.forEach((p, i) => {
      if (p.held) return;
      let t;
      if (i >= n) { // keeper
        const dx = st.seenBall.x - g[0], dy = Math.max(st.seenBall.y, 1), q = hyp(dx, dy);
        t = [g[0] + dx / q * 3.2, Math.max(1, dy / q * 3.2)];
      } else if (i === helper || (st.double && st.double.by === i)) {
        const q = st.double ? st.a[st.double.on] : c, dx = g[0] - q.x, dy = g[1] - q.y, e = hyp(dx, dy) || 1;
        // a doubling defender takes the side their team-mate is not on
        const o = st.double ? Math.sign(st.a[i].x - q.x) * s.gap * 0.7 : 0;
        t = [q.x + dx / e * s.gap * 0.8 + o, q.y + dy / e * s.gap * (st.double ? 0.2 : 0.8)];
      } else t = mark(st, i);
      go(p, t[0], t[1], s.def, dt);
      // bodies are solid: this is what makes a screen work
      st.a.forEach((q, j) => {
        const dx = p.x - q.x, dy = p.y - q.y, e = hyp(dx, dy) || 0.01;
        if (e < s.body) { p.x = q.x + dx / e * s.body; p.y = q.y + dy / e * s.body; }
      });
      st.d.forEach((q, j) => {
        if (j === i) return;
        const dx = p.x - q.x, dy = p.y - q.y, e = hyp(dx, dy) || 0.01;
        if (e < s.body) { p.x += dx / e * (s.body - e) * 0.5; p.y += dy / e * (s.body - e) * 0.5; }
      });
      [p.x, p.y] = legal(s, 'd', i, p.x, p.y);
    });
    return st;
  }

  // the player with the ball goes at the goal and finishes when close enough
  function attack(st) { if (!st.flight && !st.shot) st.going = true; }

  const copy = st => JSON.parse(JSON.stringify(st));

  function run(sport, scene) {
    const st = start(sport, scene), frames = [copy(st)], todo = scene.do.slice().sort((p, q) => p[0] - q[0]);
    for (let f = 1; f <= Math.round(scene.len / DT); f++) {
      while (todo.length && todo[0][0] <= st.t + 1e-6) {
        const [, kind, i, x, y, pace] = todo.shift();
        if (kind === 'run') { st.a[i].tx = x; st.a[i].ty = y; st.a[i].pace = pace || 1; }
        if (kind === 'pass') pass(st, i);
        if (kind === 'attack') attack(st);
        if (kind === 'double') st.double = { by: i, on: x };
      }
      step(st, DT, true); frames.push(copy(st));
    }
    return frames;
  }

  // seconds by which the attack beats the defence to a point (negative: the defence is first)
  function edge(st, x, y) {
    const s = sports[st.sport]; let a = 1e9, d = 1e9;
    for (const p of st.a) a = Math.min(a, hyp(x - p.x - p.vx * 0.3, y - p.y - p.vy * 0.3) / s.run);
    for (const p of st.d) d = Math.min(d, hyp(x - p.x - p.vx * 0.3, y - p.y - p.vy * 0.3) / s.run);
    return d - a;
  }

  // where the ball would meet player k: passes lead a runner
  function meet(st, k) {
    const s = sports[st.sport], p = st.a[k]; let t = 0;
    for (let n = 0; n < 3; n++) t = Math.min(1.6, hyp(p.x + p.vx * t - st.b.x, p.y + p.vy * t - st.b.y) / s.ball);
    const q = legal(s, 'a', k, p.x + p.vx * t, Math.max(p.y + p.vy * t, 0.3));
    return { x: q[0], y: q[1], t };
  }

  // shut: a defender gets to the ball's path first. tight: the ball arrives, but the receiver is covered.
  // open: the path is clear and the receiver has room to do something with it.
  function lane(st, to) {
    const s = sports[st.sport], r = meet(st, to), dx = r.x - st.b.x, dy = r.y - st.b.y, L = hyp(dx, dy);
    let m = 9;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12, x = st.b.x + dx * u, y = st.b.y + dy * u, tb = u * L / s.ball;
      // the first and last steps belong to the passer and the receiver's own hands or feet
      if (u * L < s.gap * 0.6 || (1 - u) * L < s.gap * 1.1) continue;
      for (const p of st.d) m = Math.min(m, Math.max(0, hyp(x - p.x, y - p.y) - s.body * 0.8) / s.def + 0.3 - tb);
    }
    return m < 0 ? 'shut' : room(st, to) < s.free ? 'tight' : 'open';
  }

  const room = (st, i) => Math.min(...st.d.map(p => hyp(p.x - st.a[i].x, p.y - st.a[i].y)));

  // The numbers if player k has the ball and goes at the goal.
  // A defender is in play if they are close enough to help and can get to k's path before k does. Each one in play leaves or keeps
  // a marked attacker, so if k's own defender is beaten the attack has one more player than the defence.
  // k without the ball is judged from when the pass would arrive. The soccer keeper is not counted.
  function count(st, k) {
    const s = sports[st.sport], g = s.goal, has = k === st.holder && !st.flight;
    const p = has ? st.a[k] : meet(st, k), L0 = hyp(p.x - g[0], p.y - g[1]), wait = has ? 0 : p.t + 0.2;
    if (s.still && (L0 > 5 || !/^G[SA]$/.test(s.att[k]))) return { a: 0, d: 0, over: false, feed: true, rank: 0, text: 'Feeding' };
    const L = Math.max(0, L0 - s.finish), inPlay = [];
    for (let j = 0; j < st.a.length; j++) {
      const q = st.d[j];
      for (let n = 0; n <= 14; n++) {
        const u = n / 14, x = p.x + (g[0] - p.x) * u * L / (L0 || 1), y = p.y + (g[1] - p.y) * u * L / (L0 || 1);
        const t = s.still ? 0.3 : u * L / (s.run * 1.12) + (L < 0.5 ? 0.25 : 0);
        const away = hyp(x - q.x, y - q.y);
        if (away < s.help && Math.max(0, away - s.body) / s.def + 0.2 - Math.max(0, wait - 0.2) <= t) { inPlay.push(j); break; }
      }
    }
    const d = inPlay.length, over = !inPlay.includes(k), a = d + (over ? 1 : 0);
    return { a, d, over, rank: (over ? 100 : 50) - d, text: a + ' on ' + d };
  }

  // A runner nobody has picked up, level with the ball or ahead of it, makes an overlap for the ball carrier too.
  function numbers(st, k) {
    const s = sports[st.sport], n = count(st, k), far = p => hyp(p.x - s.goal[0], p.y - s.goal[1]);
    if (k !== st.holder || st.flight || n.over || n.feed) return n;
    const free = st.a.some((p, j) => j !== k && far(p) < far(st.a[k]) + s.gap && lane(st, j) !== 'shut' && count(st, j).over);
    return free ? { a: n.d + 1, d: n.d, over: true, rank: 100 - n.d, text: n.d + 1 + ' on ' + n.d } : n;
  }

  // does passing to k leave the attack better off than the player with the ball attacking?
  // (a covered team-mate only counts if the pass makes an overlap)
  function better(st, k) {
    const l = lane(st, k), to = numbers(st, k);
    return l !== 'shut' && (to.over || l === 'open') && to.rank > numbers(st, st.holder).rank;
  }

  function stats(st, n) {
    const s = sports[st.sport]; n = n || 24; let own = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (edge(st, (i + .5) / n * s.w, (j + .5) / n * s.h) > 0) own++;
    const others = st.a.map((_, i) => i).filter(i => i !== st.holder);
    return {
      own: Math.round(own / n / n * 100),
      open: st.flight || st.shot ? null : others.filter(i => better(st, i)).length, of: others.length,
      room: room(st, st.flight ? st.flight.to : st.holder),
    };
  }

  root.SpaceModel = { DT, sports, start, step, run, pass, attack, numbers, better, edge, lane, room, stats, legal, copy };
})(typeof window === 'undefined' ? globalThis : window);
