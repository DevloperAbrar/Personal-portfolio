'use client';
import { useEffect, useRef, useState } from 'react';
import { Heading } from './ui';

const groups = [
  { id: 'build', label: 'Build', items: ['Next.js', 'React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'IoT', 'System design'] },
  { id: 'biz', label: 'Business', items: ['Razorpay', 'GST billing', 'Sales', 'Product strategy', 'Entrepreneurship'] },
  { id: 'grow', label: 'Growth', items: ['SEO', 'Performance ads', 'WhatsApp automation', 'Prompt engineering', 'Team leadership'] },
];
const all = groups.flatMap((g) => g.items.map((n) => ({ n, g: g.id })));

export default function Skills() {
  const pit = useRef(null);
  const api = useRef(null);
  const [hint, setHint] = useState(true);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const el = pit.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('still');
      return;
    }

    let cancelled = false;
    let cleanup = () => {};

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const Matter = (await import('matter-js')).default;
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        if (cancelled) return;

        const { Engine, Runner, Bodies, Body, Composite, Mouse, MouseConstraint, Events } = Matter;
        const engine = Engine.create();
        engine.positionIterations = 12;
        engine.velocityIterations = 10;

        const chips = [...el.querySelectorAll('.sk-chip')];
        const sizes = chips.map((c) => [c.offsetWidth, c.offsetHeight]);
        let W = el.clientWidth;
        let H = el.clientHeight;
        const T = 400;
        const rnd = Math.random;

        let walls = [];
        const buildWalls = () => {
          if (walls.length) Composite.remove(engine.world, walls);
          walls = [
            Bodies.rectangle(W / 2, H + T / 2, W * 6, T, { isStatic: true }),
            Bodies.rectangle(-T / 2, H / 2 - 3000, T, 8000, { isStatic: true }),
            Bodies.rectangle(W + T / 2, H / 2 - 3000, T, 8000, { isStatic: true }),
          ];
          Composite.add(engine.world, walls);
        };

        const bodies = sizes.map(([w, h]) =>
          Bodies.rectangle(0, 0, w, h, { restitution: 0.45, friction: 0.1, frictionAir: 0.012, chamfer: { radius: h / 2 } })
        );

        // each chip starts at its own height, so nothing overlaps at the start
        const spawn = (b, i, stacked = true) => {
          const [w] = sizes[i];
          const y = stacked ? -80 - i * 58 : -80 - rnd() * 40;
          Body.setPosition(b, { x: w / 2 + rnd() * Math.max(1, W - w), y });
          Body.setVelocity(b, { x: 0, y: 0 });
          Body.setAngle(b, (rnd() - 0.5) * 0.6);
          Body.setAngularVelocity(b, 0);
        };
        const order = bodies.map((_, i) => i).sort(() => rnd() - 0.5);
        bodies.forEach((b, i) => spawn(b, order[i]));
        buildWalls();
        Composite.add(engine.world, bodies);

        let mc = null;
        let mouse = null;
        if (!matchMedia('(pointer: coarse)').matches) {
          mouse = Mouse.create(el);
          mouse.element.removeEventListener('mousewheel', mouse.mousewheel);
          mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);
          mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
          Composite.add(engine.world, mc);
          Events.on(mc, 'startdrag', () => setHint(false));
        }
        const release = () => {
          if (mouse) mouse.button = -1;
        };
        el.addEventListener('mouseleave', release);

        Events.on(engine, 'beforeUpdate', () => {
          bodies.forEach((b) => {
            const s = Math.hypot(b.velocity.x, b.velocity.y);
            if (s > 30) Body.setVelocity(b, { x: (b.velocity.x / s) * 30, y: (b.velocity.y / s) * 30 });
          });
        });

        Events.on(engine, 'afterUpdate', () => {
          bodies.forEach((b, i) => {
            // safety net: never let a chip sink below the floor
            if (b.bounds.max.y > H + 1 && b.position.y < H + 80) {
              Body.translate(b, { x: 0, y: H - b.bounds.max.y });
              if (b.velocity.y > 0) Body.setVelocity(b, { x: b.velocity.x, y: 0 });
            }
            // fully escaped: drop it back from the top, alone
            if (b.position.y > H + 80 || b.position.x < -80 || b.position.x > W + 80) spawn(b, i, false);

            const c = chips[i];
            const [w, h] = sizes[i];
            c.style.visibility = 'visible';
            c.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
          });
        });

        const runner = Runner.create();
        Runner.run(runner, engine);

        const vis = new IntersectionObserver(([e]) => {
          runner.enabled = e.isIntersecting;
        });
        vis.observe(el);

        const ro = new ResizeObserver(() => {
          const nw = el.clientWidth;
          const nh = el.clientHeight;
          if (nw === W && nh === H) return;
          W = nw;
          H = nh;
          buildWalls();
        });
        ro.observe(el);

        const timers = [];
        api.current = {
          shake() {
            setHint(false);
            bodies.forEach((b) => {
              Body.setVelocity(b, { x: (rnd() - 0.5) * 22, y: -(9 + rnd() * 12) });
              Body.setAngularVelocity(b, (rnd() - 0.5) * 0.3);
            });
          },
          drop() {
            setHint(false);
            const o = bodies.map((_, i) => i).sort(() => rnd() - 0.5);
            bodies.forEach((b, i) => spawn(b, o[i]));
          },
          jump(id) {
            setHint(false);
            bodies.forEach((b, i) => {
              if (chips[i].dataset.g !== id) return;
              Body.setVelocity(b, { x: (rnd() - 0.5) * 8, y: -(14 + rnd() * 6) });
              Body.setAngularVelocity(b, (rnd() - 0.5) * 0.25);
              chips[i].dataset.pulse = '1';
              timers.push(setTimeout(() => delete chips[i].dataset.pulse, 1100));
            });
          },
        };

        cleanup = () => {
          api.current = null;
          timers.forEach(clearTimeout);
          el.removeEventListener('mouseleave', release);
          ro.disconnect();
          vis.disconnect();
          Runner.stop(runner);
          Events.off(engine);
          if (mc) Events.off(mc);
          Composite.clear(engine.world, false);
          Engine.clear(engine);
        };
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      cleanup();
    };
  }, []);

  const toggle = (id) => {
    const next = active === id ? null : id;
    setActive(next);
    if (next && api.current) api.current.jump(next);
  };

  return (
    <section id="skills" className="sec">
      <div className="wrap">
        <Heading kicker="Skills" title="The toolkit behind the products." sub="Pick them up and throw them around, or tap a group to see what belongs together." />

        <div className="sk-bar">
          <div className="sk-legend">
            {groups.map((g) => (
              <button key={g.id} data-g={g.id} className={`sk-pill ${active === g.id ? 'on' : ''}`} onClick={() => toggle(g.id)}>
                <i />
                {g.label}
                <em>{g.items.length}</em>
              </button>
            ))}
          </div>
          <div className="sk-actions">
            <button className="btn line" onClick={() => api.current && api.current.shake()}>
              Shake
            </button>
            <button className="btn line" onClick={() => api.current && api.current.drop()}>
              Drop again
            </button>
          </div>
        </div>

        <div className="sk-pit" ref={pit} data-active={active || undefined}>
          {hint && (
            <span className="sk-hint">
              <span className="fine">Drag, throw, flick them</span>
              <span className="coarse">Tap Shake to play</span>
            </span>
          )}
          {all.map((s) => (
            <span className="sk-chip" data-g={s.g} key={s.n}>
              {s.n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}