"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { brand, solutions } from "@/lib/site";
import { Button } from "./ui/button";

export function Logo() {
  return (
    <a href="/" className="logo" aria-label={brand.name + " home"}>
      <img src={brand.logo} width="31" height="31" alt="" />
      <span>
        {brand.name}
      </span>
    </a>
  );
}
const groups = [
  {
    name: "Solutions",
    items: Object.entries(solutions).map(([slug, v]) => [
      v.name,
      "/solutions/" + slug + "/",
    ]),
  },
  {
    name: "Resources",
    items: [
      ["Architecture", "/architecture/"],
      ["Security", "/security/"],
      ["Pricing & cost calculator", "/pricing/"],
      ["Documentation", "/documentation/"],
      ["About Forge", "/about/"],
      ["Contact", "/contact/"],
    ],
  },
];
export function SiteHeader() {
  const [mobile, setMobile] = useState(false),
    [group, setGroup] = useState("");
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) {
        setGroup("");
        setMobile(false);
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setGroup("");
        setMobile(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <header className="header" ref={ref}>
      <div className="wrap headerin">
        <Logo />
        <nav
          aria-label="Main navigation"
          className={mobile ? "nav open" : "nav"}
        >
          <a
            href="/#workstations"
            onClick={() => {
              setGroup("");
              setMobile(false);
            }}
          >
            Workstations
          </a>
          <a href="/platform/">Platform</a>
          {groups.map((g) => (
            <div className="navgroup" key={g.name}>
              <button
                aria-expanded={group === g.name}
                onClick={() => setGroup(group === g.name ? "" : g.name)}
              >
                {g.name}
                <ChevronDown size={13} />
              </button>
              {group === g.name && (
                <div className="dropdown">
                  {g.items.map(([label, url]) => (
                    <a key={url} href={url}>
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="headActions">
          <Button variant="light" asChild>
            <a href="/contact/?type=demo">Talk to us</a>
          </Button>
          <Button className="orderAction" variant="light" asChild><a href="/order/">Order</a></Button>
          <button
            className="menubtn"
            aria-label={mobile ? "Close navigation" : "Open navigation"}
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer>
      <div className="wrap footerTop">
        <div>
          <Logo />
          <p>Your AI. Your hardware. Your data.</p>
        </div>
        <div className="footlinks">
          {[
            ["Workstations", "/#workstations"],
            ["Platform", "/platform/"],
            ["Solutions", "/solutions/enterprise/"],
            ["Documentation", "/documentation/"],
            ["Security", "/security/"],
            ["Architecture", "/architecture/"],
            ["Pricing", "/pricing/"],
            ["Contact", "/contact/"],
          ].map(([l, h]) => (
            <a key={l} href={h}>
              {l}
            </a>
          ))}
        </div>
      </div>
      <div className="wrap footerBase">
        <span>© Forge</span>
        <div>
          <a href="/privacy/">Privacy policy</a>
          <a href="/terms/">Terms of service</a>
        </div>
      </div>
    </footer>
  );
}
