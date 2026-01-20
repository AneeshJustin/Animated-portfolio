import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Float, Sparkles } from "@react-three/drei";
import { motion, useScroll, useSpring } from "framer-motion";

function DevScene({ scrollP = 0 }: { scrollP?: number }) {
  const groupRef = useRef<any>(null);
  const codeRef = useRef<any>(null);
  const browserRef = useRef<any>(null);
  const mobileRef = useRef<any>(null);
  const lightRef = useRef<any>(null);
  // floating front-end panels with cursor tracking
  useFrame((state) => {
    const px = state.pointer.x;
    const py = state.pointer.y;
    const targetRotY = px * 0.15;
    const targetRotX = -py * 0.1;
    if (groupRef.current) {
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.06;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.06;
      // Zoom the whole scene smoothly with scroll (eased by spring via scrollP updates)
      const targetScale = 1 + scrollP * 0.35; // up to ~1.35x
      const s = groupRef.current.scale.x + (targetScale - groupRef.current.scale.x) * 0.1;
      groupRef.current.scale.set(s, s, s);
    }
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const move = (
      ref: React.RefObject<any>,
      base: { x: number; y: number; z: number },
      strength: number
    ) => {
      if (!ref.current) return;
      const tx = base.x + px * strength;
      const ty = base.y + py * strength + scrollP * -0.4; // scroll parallax on Y
      ref.current.position.x = lerp(ref.current.position.x, tx, 0.08);
      ref.current.position.y = lerp(ref.current.position.y, ty, 0.08);
    };
    move(codeRef, { x: -1.6, y: 0.4, z: 0 }, 0.12);
    move(browserRef, { x: 1.8, y: 0.6, z: -0.2 }, 0.1);
    move(mobileRef, { x: 0, y: -0.2, z: 0.6 }, 0.14);
    // subtle camera parallax
    const camBase = { x: 3, y: 2.5, z: 5 };
    state.camera.position.x = lerp(state.camera.position.x, camBase.x + px * 0.25, 0.05);
    state.camera.position.y = lerp(state.camera.position.y, camBase.y + py * -0.2 + scrollP * 0.4, 0.05);
    // Stronger, eased zoom-in on scroll (paired with group scale)
    state.camera.position.z = lerp(state.camera.position.z, camBase.z + scrollP * -1.6, 0.07);
    state.camera.lookAt(0, 0.2, 0);
    // light follows slightly
    if (lightRef.current) {
      lightRef.current.position.x = lerp(lightRef.current.position.x, 2 + px * 1.2, 0.08);
      lightRef.current.position.y = lerp(lightRef.current.position.y, 3 + (py * -1) + scrollP * 0.6, 0.08);
    }
  });
  return (
    <group ref={groupRef}>
      <Sparkles count={50} scale={[6, 4, 2]} size={2} speed={0.5} opacity={0.5} color="#60a5fa" />

      {/* Code panel */}
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4} position={[-1.6, 0.4, 0]}>
        <group ref={codeRef}>
          <mesh>
            <planeGeometry args={[2.1, 1.3]} />
            <meshStandardMaterial color="#0b1220" roughness={1} metalness={0} />
          </mesh>
          <Text fontSize={0.12} position={[-0.95, 0.45, 0.01]} anchorX="left" anchorY="top" color="#e5e7eb">
{`const skills = ["React", "TypeScript", "CSS"];
return skills.map(s => <Badge key={s}>{s}</Badge>);`}
          </Text>
        </group>
      </Float>

      {/* Browser panel */}
      <Float speed={1} rotationIntensity={0.25} floatIntensity={0.35} position={[1.8, 0.6, -0.2]}>
        <group ref={browserRef}>
          <mesh>
            <planeGeometry args={[2.3, 1.4]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0, 0.55, 0.01]}>
            <planeGeometry args={[2.3, 0.2]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
          <Text fontSize={0.1} position={[-1.05, 0.52, 0.02]} anchorX="left" anchorY="middle" color="#9ca3af">● ● ●</Text>
          <Text fontSize={0.12} position={[-1.0, 0.15, 0.02]} anchorX="left" anchorY="middle" color="#93c5fd">
            UI · Components · Animations
          </Text>
          <Text fontSize={0.1} position={[-1.0, -0.15, 0.02]} anchorX="left" anchorY="middle" color="#c4b5fd">
            Tailwind · Framer Motion
          </Text>
        </group>
      </Float>

      {/* Mobile panel */}
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.45} position={[0, -0.2, 0.6]}>
        <group ref={mobileRef}>
          <mesh>
            <planeGeometry args={[0.9, 1.6]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text fontSize={0.1} position={[0, 0.5, 0.02]} anchorX="center" anchorY="middle" color="#60a5fa">
            Responsive
          </Text>
          <Text fontSize={0.09} position={[0, 0.28, 0.02]} anchorX="center" anchorY="middle" color="#38bdf8">
            PWA-ready
          </Text>
          <Text fontSize={0.09} position={[0, 0.06, 0.02]} anchorX="center" anchorY="middle" color="#34d399">
            A11y
          </Text>
        </group>
      </Float>

      {/* Removed ground/grid surface for a cleaner, more professional look */}
      <pointLight ref={lightRef} position={[2, 3, 2]} intensity={1.2} />
    </group>
  );
}

export function Welcome() {
  useEffect(() => {}, []);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.2 });
  // derive smoothed scroll progress for 3D scene (0..1) with spring for animated zoom
  const zoomProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.7 });
  const [scrollP, setScrollP] = useState(0);
  useEffect(() => {
    const unsub = zoomProgress.on("change", (v) => setScrollP(v));
    return () => unsub();
  }, [zoomProgress]);
  // Theme toggle (light/dark) with persistence
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  });
  useEffect(() => {
    try {
      localStorage.setItem('theme', theme);
      const root = document.documentElement;
      if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    } catch {}
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  // Floating back-to-top button visibility
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => setShowTop(v > 0.2));
    return () => unsub();
  }, [scrollYProgress]);
  // Typewriter rotating roles
  const roles = [
    "Frontend Engineer",
    "React/TypeScript Developer",
    "UI Engineer",
    "Web Performance Enthusiast",
  ];
  const [roleIndex, setRoleIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const current = roles[roleIndex % roles.length];
    const speed = deleting ? 35 : 70;
    const timer = setTimeout(() => {
      if (!deleting && typed.length < current.length) {
        setTyped(current.slice(0, typed.length + 1));
      } else if (!deleting && typed.length === current.length) {
        setDeleting(true);
      } else if (deleting && typed.length > 0) {
        setTyped(current.slice(0, typed.length - 1));
      } else if (deleting && typed.length === 0) {
        setDeleting(false);
        setRoleIndex((i) => (i + 1) % roles.length);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [typed, deleting, roleIndex]);
  // Tilt card for interactive hover on project items
  function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [frozen, setFrozen] = useState(false);
    const reset = () => setTilt({ x: 0, y: 0 });
    return (
      <motion.div
        onMouseMove={(e) => {
          // Avoid tilting when hovering interactive children (links, buttons)
          const target = e.target as HTMLElement;
          if (frozen || (target && target.closest('a,button,[role="button"],input,textarea,select'))) return;
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          setTilt({ x: (py - 0.5) * -10, y: (px - 0.5) * 12 });
        }}
        onMouseDown={() => setFrozen(true)}
        onMouseUp={() => setFrozen(false)}
        onMouseLeave={() => {
          setFrozen(false);
          reset();
        }}
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: "spring", stiffness: 220, damping: 18, mass: 0.6 }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }
  // Unique nav animation: a shared, sliding gradient pill under hovered/focused/active item
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [activeNav, setActiveNav] = useState<string | null>("#about");
  useEffect(() => {
    const sectionIds = ["#about", "#timeline", "#achievements", "#services", "#skills", "#projects", "#experience", "#contact"];
    const elements = sectionIds
      .map((id) => document.querySelector(id))
      .filter((el): el is Element => !!el);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveNav(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0.1, 0.25, 0.5, 0.75] }
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  // (Removed magnetic/confetti CTA to keep the Hire Me button static)
  // Sections content
  const sections: { id: string; title: string; content: React.ReactNode }[] = [
    { id: "about", title: "About", content: (
      <p>
        Frontend engineer focused on React, TypeScript, and modern tooling. I build accessible,
        performant interfaces with a keen eye for design systems and motion.
      </p>
    ) },
    { id: "why", title: "Why hire me?", content: (
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { h: "Full‑stack mindset", d: "Comfortable across React UIs and Node APIs with testing and CI." },
          { h: "Performance & A11y", d: "Ship fast, accessible experiences with measurable results." },
          { h: "Ownership", d: "Bias for shipping, communication, and iterating with feedback." },
        ].map((b) => (
          <div key={b.h} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 backdrop-blur">
            <h3 className="font-semibold mb-1">{b.h}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">{b.d}</p>
          </div>
        ))}
      </div>
    ) },
    { id: "timeline", title: "Education", content: (
      <ol className="relative border-s border-gray-200 dark:border-gray-800 space-y-8">
        {[
          { title: "B.Tech in Computer Science & Engineering ", time: "2021-2025", desc: "University College of Engineering Kariavattom (2021 – 2025)." }
        ].map((e) => (
          <li key={e.title} className="ms-4">
            <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
            <time className="text-xs text-gray-500 dark:text-gray-400">{e.time}</time>
            <h3 className="text-base font-semibold">{e.title} </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">{e.desc}</p>
          </li>
        ))}
      </ol>
    ) },
    { id: "achievements", title: "Achievements", content: (
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { k: "+10", v: "Projects Delivered" },
          { k: "~90+", v: "Lighthouse Perf Scores" },
          { k: "<200ms", v: "API P99 Latency (demo)" },
          { k: "100%", v: "A11y checks on key pages" },
        ].map((m) => (
          <div key={m.v} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 backdrop-blur text-center">
            <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">{m.k}</div>
            <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">{m.v}</div>
          </div>
        ))}
      </div>
    ) },
    { id: "services", title: "Services", content: (
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { title: "Frontend Engineering", points: ["React/TS apps", "Design systems", "A11y & performance"] },
          { title: "Backend & APIs", points: ["Node.js/Express", "REST/GraphQL", "Auth & testing"] },
          { title: "DevOps & Tooling", points: ["Vite/CI", "Deploy on Vercel", "Monitoring & logs"] },
        ].map((s) => (
          <div key={s.title} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 backdrop-blur">
            <h3 className="text-lg font-semibold mb-3">{s.title}</h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
              {s.points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ) },
    { id: "skills", title: "Skills", content: (
      <motion.ul
        className="grid sm:grid-cols-2 md:grid-cols-3 gap-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06 } },
        }}
      >
        {[
          "React & TypeScript",
          "Tailwind CSS",
          "Framer Motion",
          "Three.js / React Three Fiber",
          "Git & Vite",
          "Responsive & Accessible UI",
        ].map((skill) => (
          <motion.li
            key={skill}
            className="p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 backdrop-blur"
            variants={{ hidden: { opacity: 0, y: 12, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1 } }}
            whileHover={{ y: -3, boxShadow: "0 10px 20px -12px rgba(59,130,246,0.45)" }}
            transition={{ type: "spring", stiffness: 240, damping: 20 }}
          >
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
              <span>{skill}</span>
            </div>
            <motion.div
              className="mt-3 h-1 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden"
              initial={{ width: 0 }}
              whileInView={{ width: "100%" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="h-full w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
            </motion.div>
          </motion.li>
        ))}
      </motion.ul>
    ) },
    { id: "projects", title: "Projects", content: (
      <div className="grid md:grid-cols-2 gap-6">
        {[
          {
            name: "Net-Flix-Clone",
            desc: "A Netflix-inspired streaming platform clone built with React,CSS and Firebase",
            tags: ["React", "CSS", "Firebase"],
            live: "https://net-flix-clone.onrender.com",
            code: "https://github.com/AneeshJustin/Net-Flix_clone.git",
          },
          {
            name: "Crowdsourced Review System",
            desc: "Real people. Real reviews. Discover and share honest opinions with the crowd built with Mern.",
            tags: ["React", "CSS", "Express", "MUI","MongoDB","NodeJS"],
            live: "https://crowd-sourced-review-system-f.onrender.com",
            code: "https://github.com/AneeshJustin/Crowd-Sourced-Review-System",
          },
        ].map((p) => (
          <div
            key={p.name}
            className="group relative rounded-xl border border-gray-200/80 dark:border-gray-800/80 p-5 bg-white/60 dark:bg-gray-900/40 backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-12px_rgba(99,102,241,0.25)]"
          >
            {/* subtle gradient glow on hover */}
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-px rounded-[13px] bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold mb-1 tracking-tight">{p.name}</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{p.desc}</p>
              </div>
              <div className="shrink-0 flex gap-2">
                <a
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline relative z-20"
                  href={p.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${p.name} live site`}
                  title={`Open ${p.name} live site`}
                >
                  Live
                </a>
                <a
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline relative z-20"
                  href={p.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${p.name} code on GitHub`}
                  title={`Open ${p.name} code on GitHub`}
                >
                  Code
                </a>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2 py-1 rounded-full border border-gray-200/70 dark:border-gray-700/70 bg-white/70 dark:bg-gray-900/50 backdrop-blur-sm"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    ) },
    { id: "experience", title: "Experience", content: (
      <p>
        Fresher with internship exposure and hands-on projects. I collaborate well, learn fast,
        and ship thoughtfully.
      </p>
    ) },
    { id: "contact", title: "Contact", content: (
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.target as HTMLFormElement;
          const name = (form.elements.namedItem("name") as HTMLInputElement).value;
          const email = (form.elements.namedItem("email") as HTMLInputElement).value;
          const message = (form.elements.namedItem("message") as HTMLTextAreaElement).value;
          const gmailURL = `https://mail.google.com/mail/?view=cm&fs=1&to=aneeshjustinoo7@gmail.com&su=Message%20from%20${encodeURIComponent(name)}&body=From:%20${encodeURIComponent(email)}%0A%0A${encodeURIComponent(message)}`;
          window.open(gmailURL, "_blank");
        }} 
        className="grid gap-3 max-w-xl"
      >
        <div className="grid gap-1">
          <label htmlFor="name" className="text-sm">Name</label>
          <input id="name" name="name" required className="rounded-md border border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-gray-900/50 px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label htmlFor="email" className="text-sm">Email</label>
          <input id="email" type="email" name="email" required className="rounded-md border border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-gray-900/50 px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label htmlFor="message" className="text-sm">Message</label>
          <textarea id="message" name="message" rows={4} required className="rounded-md border border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-gray-900/50 px-3 py-2" />
        </div>
        <div className="flex gap-3">
          <button type="submit" className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">Send</button>             
        </div>
      </form>
    ) },
  ];
  return (
    <div className="min-h-screen">
      {/* Scroll progress bar */}
      <motion.div className="fixed top-0 left-0 right-0 h-1 origin-left z-[60] bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" style={{ scaleX }} />
      <header className="sticky top-0 z-50 backdrop-blur bg-white/60 dark:bg-gray-950/60 border-b border-gray-200/60 dark:border-gray-800/60">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <a href="#hero" className="font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:opacity-90 transition-opacity">Aneesh J</a>
          <nav className="hidden sm:flex items-center">
            <div className="relative flex items-center gap-1 rounded-full border border-gray-200/70 dark:border-gray-800/70 bg-white/60 dark:bg-gray-950/60 shadow-sm px-2 py-1">
              {[
                { href: "#about", label: "About" },
                { href: "#skills", label: "Skills" },
                { href: "#projects", label: "Projects" },
                { href: "#experience", label: "Experience" },
                { href: "#contact", label: "Contact" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredNav(item.href)}
                  onMouseLeave={() => setHoveredNav((prev) => (prev === item.href ? null : prev))}
                  onFocus={() => setHoveredNav(item.href)}
                  onBlur={() => setHoveredNav((prev) => (prev === item.href ? null : prev))}
                  className="relative group px-3 py-2 text-sm rounded-full text-gray-700 dark:text-gray-200 transition-colors"
                >
                  {(hoveredNav === item.href || activeNav === item.href) && (
                    <motion.span
                      layoutId="navPill"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20"
                      transition={{ type: "spring", stiffness: 500, damping: 34, mass: 0.6 }}
                    />
                  )}
                  <span className="relative">
                    {item.label}
                    <motion.span
                      className="absolute left-0 -bottom-0.5 h-0.5 w-full bg-gradient-to-r from-blue-500 to-purple-500"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: hoveredNav === item.href || activeNav === item.href ? 1 : 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ transformOrigin: "left" }}
                    />
                  </span>
                </a>
              ))}
            </div>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-gray-200/70 dark:border-gray-800/70 bg-white/70 dark:bg-gray-900/70 hover:bg-white dark:hover:bg-gray-900 transition-colors"
              title={theme === 'dark' ? 'Light' : 'Dark'}
            >
              {theme === 'dark' ? (
                // Sun icon
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M12 4.5a1 1 0 0 0 1-1V2a1 1 0 1 0-2 0v1.5a1 1 0 0 0 1 1Zm0 17a1 1 0 0 0-1 1V24a1 1 0 1 0 2 0v-1.5a1 1 0 0 0-1-1Zm7.778-13.278a1 1 0 0 0 0-1.415l-1.06-1.06a1 1 0 1 0-1.415 1.414l1.06 1.061a1 1 0 0 0 1.415 0ZM6.697 19.364a1 1 0 0 0-1.414 0l-1.06 1.06A1 1 0 0 0 5.636 21.84l1.06-1.06a1 1 0 0 0 0-1.415ZM4.5 12a1 1 0 0 0-1-1H2a1 1 0 1 0 0 2h1.5a1 1 0 0 0 1-1Zm17 0a1 1 0 0 0 1-1H24a1 1 0 1 0 0 2h-1.5a1 1 0 0 0-1-1ZM6.697 4.636a1 1 0 1 0-1.414-1.415l-1.06 1.061A1 1 0 1 0 5.636 5.05l1.06-1.06ZM17.303 19.364a1 1 0 0 0 1.414 1.415l1.06-1.061a1 1 0 1 0-1.414-1.414l-1.06 1.06ZM12 7a5 5 0 1 0 0 10A5 5 0 0 0 12 7Z"/>
                </svg>
              ) : (
                // Moon icon
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M21.752 15.002A9 9 0 0 1 9.003 2.253a.75.75 0 0 0-.954-.954 10.5 10.5 0 1 0 16.653 16.653.75.75 0 0 0-.954-.95Z"/>
                </svg>
              )}
            </button>
          </div>
        </div>
        </header>
      <main>
        <section id="hero" className="min-h-[65vh] grid md:grid-cols-2 gap-8 items-center container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h1 className="text-4xl md:text-6xl font-bold">Hi, I'm Aneesh J</h1>
            <motion.p
              className="text-gray-600 dark:text-gray-300 max-w-prose min-h-6 font-medium"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              {typed}
              </span>
              <span className="inline-block w-2 ml-0.5 h-5 align-[-2px] bg-gray-700 dark:bg-gray-200 animate-pulse" />
            </motion.p>
            {/* Quick badges to hint expertise */}
            <div className="flex flex-wrap gap-2">
              {['React', 'TypeScript', 'Tailwind', 'Framer Motion', 'Three.js'].map((b) => (
                <span key={b} className="text-xs px-2 py-1 rounded-full border border-gray-200/70 dark:border-gray-800/70 bg-white/70 dark:bg-gray-900/60 backdrop-blur-sm">
                  {b}
                </span>
              ))}
            </div>
            <div className="flex gap-3">
              <motion.a
                href="#projects"
                whileHover={{ y: -2, boxShadow: "0 14px 28px -14px rgba(59,130,246,0.75)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h15A1.5 1.5 0 0 1 21 4.5V6H3V4.5ZM3 8h18v11.5A1.5 1.5 0 0 1 19.5 21h-15A1.5 1.5 0 0 1 3 19.5V8Zm5 3a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Z"/></svg>
                <span>View Projects</span>
              </motion.a>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=aneeshjustinoo7@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-blue-600/60 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/30"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M1.5 6.75A2.25 2.25 0 0 1 3.75 4.5h16.5A2.25 2.25 0 0 1 22.5 6.75v10.5A2.25 2.25 0 0 1 20.25 19.5H3.75A2.25 2.25 0 0 1 1.5 17.25V6.75Zm3.03-.28a.75.75 0 0 0-1.06 1.06l7.5 7.5a.75.75 0 0 0 1.06 0l7.5-7.5a.75.75 0 1 0-1.06-1.06L12 13.19 4.53 6.47Z"/></svg>
                <span>Hire Me</span>
              </a>
              <a
                href="/resume.pdf"
                // download="Aneesh_Resmume.pdf"
                target="_blank" rel="noopener noreferrer"
                className="relative inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 overflow-hidden group"
              >
                <span className="relative z-10 inline-flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:translate-y-[1px]"><path d="M12 3a1 1 0 011 1v9.586l2.293-2.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L11 13.586V4a1 1 0 011-1zM5 19a1 1 0 011-1h12a1 1 0 110 2H6a1 1 0 01-1-1z"/></svg>
                  <span>Download Resume</span>
                </span>
                <span
                  aria-hidden
                  className="absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-black/10 to-transparent dark:via-white/10 skew-x-[-20deg] transition-transform duration-700 ease-out group-hover:translate-x-[120%]"
                />
              </a>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="h-[360px] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 relative"
          >
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <Canvas shadows camera={{ position: [3, 2.5, 5], fov: 50 }}>
              <ambientLight intensity={0.6} />
              <directionalLight position={[3, 5, 2]} intensity={1} castShadow />
              <DevScene scrollP={scrollP} />
              <OrbitControls enablePan={false} enableZoom={false} />
            </Canvas>
          </motion.div>
        </section>

        {sections.map((section) => (
          <section key={section.id} id={section.id} className="container mx-auto px-4 py-20">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl font-semibold mb-6 tracking-tight"
            >
              {section.title}
            </motion.h2>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              {section.content}
            </motion.div>
          </section>
        ))}
        {/* Back-to-top floating button */}
        {showTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:shadow-xl"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 5.5a1 1 0 0 1 .78.375l4.5 5.5a1 1 0 1 1-1.56 1.25L13 8.884V19a1 1 0 1 1-2 0V8.884l-2.72 3.741a1 1 0 1 1-1.56-1.25l4.5-5.5A1 1 0 0 1 12 5.5Z"/></svg>
            <span className="text-sm">Top</span>
          </motion.button>
        )}
        <footer className="relative mt-10 overflow-hidden border-t border-gray-200 dark:border-gray-800 bg-gradient-to-b from-transparent to-gray-50/40 dark:to-gray-900/40">
          {/* Animated gradient accent line */}
          <motion.div
            className="h-px bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeInOut" }}
            style={{ transformOrigin: "left" }}
          />

          {/* Floating blurred blobs */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-20 -left-20 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl"
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -right-16 h-60 w-60 rounded-full bg-fuchsia-500/20 blur-3xl"
            animate={{ x: [0, -40, 0], y: [0, 25, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative container mx-auto px-4 py-8">
            <div className="grid gap-8 md:grid-cols-3 items-start">
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500">
                  Aneesh J
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Frontend Developer</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                  Crafting delightful, performant web apps with React, TypeScript, and modern UI.
                </p>
              </motion.div>
              <motion.div
                className="flex md:justify-center"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <ul className="grid grid-cols-2 gap-3 text-sm">
                  <li><a className="hover:text-blue-600" href="#about">About</a></li>
                  <li><a className="hover:text-blue-600" href="#skills">Skills</a></li>
                  <li><a className="hover:text-blue-600" href="#projects">Projects</a></li>
                  <li><a className="hover:text-blue-600" href="#experience">Experience</a></li>
                  <li><a className="hover:text-blue-600" href="#contact">Contact</a></li>
            </ul>
              </motion.div>
              <motion.div
                className="md:justify-end flex"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
              >
                <div className="flex gap-3">
                  <motion.a
                    variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                    whileHover={{ y: -2, rotate: -1 }}
                    whileTap={{ scale: 0.98 }}
                    href="https://github.com/AneeshJustin" target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M12 .5a12 12 0 00-3.793 23.4c.6.111.82-.261.82-.58 0-.287-.011-1.244-.017-2.258-3.338.726-4.042-1.612-4.042-1.612-.546-1.387-1.333-1.757-1.333-1.757-1.09-.745.083-.73.083-.73 1.205.084 1.84 1.238 1.84 1.238 1.072 1.836 2.812 1.306 3.497.998.108-.777.42-1.306.763-1.606-2.665-.305-5.466-1.333-5.466-5.93 0-1.31.469-2.381 1.236-3.221-.124-.304-.536-1.53.117-3.187 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 016.003 0c2.291-1.552 3.298-1.23 3.298-1.23.655 1.657.243 2.883.119 3.187.77.84 1.235 1.911 1.235 3.221 0 4.61-2.806 5.623-5.479 5.92.431.372.815 1.102.815 2.222 0 1.603-.015 2.896-.015 3.293 0 .321.218.695.826.577A12 12 0 0012 .5z"/></svg>
                    <span>GitHub</span>
                  </motion.a>
                  <motion.a
                    variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                    whileHover={{ y: -2, rotate: 1 }}
                    whileTap={{ scale: 0.98 }}
                    href="https://www.linkedin.com/in/aneesh-j-748bb6332/" target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM0 8h5v16H0V8zm7.5 0H12v2.2h.06c.63-1.2 2.17-2.47 4.47-2.47 4.78 0 5.66 3.15 5.66 7.25V24h-5V16c0-1.91-.03-4.36-2.66-4.36-2.66 0-3.07 2.08-3.07 4.22V24h-5V8z"/></svg>
                    <span>LinkedIn</span>
                  </motion.a>
                  <a href="https://mail.google.com/mail/?view=cm&fs=1&to=aneeshjustinoo7@gmail.com" className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 2l-8 5L4 6h16zM4 18V8l8 5 8-5v10H4z"/></svg>
                    <span>Hire Me</span>
                  </a>
                </div>
              </motion.div>
        </div>
            <motion.div
              className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <span>© {new Date().getFullYear()} Aneesh J. Built with React, Tailwind & Three.js.</span>
              <a href="#hero" className="hover:text-blue-600">Back to top ↑</a>
            </motion.div>
      </div>
        </footer>
    </main>
    </div>
  );
}
