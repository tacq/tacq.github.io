# -*- coding: utf-8 -*-
"""Generate the TACQ Games hub (games/index.html) and themed detail pages from catalog.py.
Run from anywhere:  python3 games/tools/build_games.py
"""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from catalog import GAMES, LANGS, EMAIL, CHANNEL, VERIFIED  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # .../games
e = lambda s: html.escape(str(s), quote=True)

CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://i.ytimg.com; "
       "media-src 'self'; font-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; "
       "object-src 'none'; base-uri 'self'; form-action 'none'")

APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.7 19.5c-.8 1.2-1.7 2.4-3 2.4-1.3 0-1.7-.8-3.2-.8-1.5 0-2 .8-3.2.8-1.3 0-2.3-1.3-3.1-2.5C4.5 17 3.2 12.6 5 9.6c.9-1.5 2.5-2.5 4.2-2.5 1.3 0 2.5.9 3.3.9.8 0 2.2-1.1 3.8-.9.6 0 2.5.3 3.7 2-3.2 1.9-2.7 6.2.5 7.4-.5 1.1-1.1 2.2-1.8 3zM15.4 5.3c.7-.9 1.2-2 1-3.3-1 .1-2.3.7-3 1.5-.7.8-1.2 2-1.1 3.2 1.2.1 2.4-.5 3.1-1.4z"/></svg>'
PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.6 2.3a1.5 1.5 0 0 0-.6 1.2v17a1.5 1.5 0 0 0 .6 1.2l9.4-9.7L3.6 2.3zm10.6 8.5 3.1-3.1-11-6.2 7.9 9.3zm0 2.4-7.9 9.3 11-6.2-3.1-3.1zm4.4-4.2-2.7 2.8 2.7 2.8 2.9-1.6a1.4 1.4 0 0 0 0-2.4l-2.9-1.6z"/></svg>'
YT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>'
PLAYICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'

ST_LABEL = {"live": "Out now", "review": "In review", "soon": "Coming soon", "dev": "In development"}


def overall(g):
    s = {g["ios_status"], g["android_status"]}
    if "live" in s:
        return "live"
    if "review" in s or "soon" in s:
        return "soon"
    return "dev"


def platform_text(g):
    i, a = g["ios_status"], g["android_status"]
    if i == "live" and a == "live":
        return "iOS & Android"
    if a == "live":
        return "Android · iOS " + ST_LABEL[i].lower()
    if i == "live":
        return "iOS · Android " + ST_LABEL[a].lower()
    return "iOS & Android · " + ST_LABEL[overall(g)].lower()


def store_btn(kind, url, status):
    icon, small, big = (APPLE, "Download on the", "App Store") if kind == "ios" else (PLAY, "Get it on", "Google Play")
    if status == "live" and url:
        return f'<a class="store" href="{e(url)}" target="_blank" rel="noopener noreferrer">{icon}<span><small>{small}</small><b>{big}</b></span></a>'
    return f'<span class="store soon" aria-disabled="true">{icon}<span><small>{e(ST_LABEL[status])} on</small><b>{big}</b></span></span>'


def stores(g):
    return '<div class="stores">' + store_btn("ios", g.get("ios"), g["ios_status"]) + store_btn("android", g.get("android"), g["android_status"]) + "</div>"


def status_pills(g):
    out = []
    for k, lab in (("ios_status", "iOS"), ("android_status", "Android")):
        st = g[k]
        cls = "live" if st == "live" else ("dev" if st == "dev" else "soon")
        out.append(f'<span class="st {cls}">{lab} · {e(ST_LABEL[st])}</span>')
    return "".join(out)


def yt_url(v):
    vid, title, kind = v
    return f"https://www.youtube.com/shorts/{vid}" if kind == "short" else f"https://www.youtube.com/watch?v={vid}"


# ---------------------------------------------------------------- widget markup
def widget_html(g):
    w = g["widget"]
    attrs = f'data-widget="{w}"'
    inner = ""
    if w == "merge":
        attrs += f' data-tiers="{e(g["tiers"])}" data-drop="{e(g.get("toy_drop", "Drop"))}" data-win="{e(g.get("toy_win", ""))}"'
    if w == "arcade":
        tabs, panes = [], []
        for i, (src, cap) in enumerate(g["shots"][1:5]):
            f = g["features"][i]
            tabs.append(f'<button type="button" class="tw-tab{" on" if i == 0 else ""}" role="tab" aria-selected="{"true" if i == 0 else "false"}">{e(f[0])} {e(f[1])}</button>')
            panes.append(f'<div class="tw-pane"{"" if i == 0 else " hidden"} role="tabpanel"><img src="{e(src)}" alt="{e(cap)} screenshot" loading="lazy"><div><h4>{e(f[1])}</h4><p>{e(f[2])}</p></div></div>')
        inner = ('<div class="tw-tabs" role="tablist">' + "".join(tabs) + "</div>" + "".join(panes) +
                 '<div class="tw-stack"><div class="tw-sky"><div class="tw-mover"></div><div class="tw-tower"></div></div>'
                 '<button type="button" class="tw-btn tw-tap">DROP</button><p class="tw-msg" aria-live="polite">Tap to drop the slab!</p></div>')
    return f'<div class="toy reveal" {attrs} aria-label="{e(g["toy_title"])} interactive demo">{inner}</div>'


# ---------------------------------------------------------------- detail page
def detail(g, all_games):
    slug = g["slug"]
    title = g["title"]
    st = overall(g)
    vids = g.get("videos") or []
    main_v = vids[0] if vids else None
    shots = g["shots"]
    landscape = g.get("landscape")
    primary = g.get("ios") if g["ios_status"] == "live" else (g.get("android") if g["android_status"] == "live" else None)
    desc = f'{title} — {g["sub"]}. {g["blurb"]}'

    nav_links = []
    if main_v:
        nav_links.append('<a href="#trailer">Trailer</a>')
    nav_links += ['<a href="#features">Features</a>', '<a href="#try">Try it</a>', '<a href="#screens">Screens</a>', '<a href="#info">Info</a>']
    nav_cta = (f'<a class="btn btn-main btn-sm" href="{e(primary)}" target="_blank" rel="noopener noreferrer">Play free</a>' if primary
               else f'<a class="btn btn-ghost btn-sm" href="{e(CHANNEL)}" target="_blank" rel="noopener noreferrer">Follow</a>')

    art_mode = g.get("art_mode", "wide")
    hero_bg = g["art"]
    soft = " soft" if g.get("baked_title") else ""

    # trailer section
    trailer = ""
    if main_v:
        vid, vt, kind = main_v
        thumb = f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
        others = "".join(
            f'<button type="button" data-yt="{e(v[0])}" data-target="#player"><span class="vi">▶</span><span>{e(v[1])}<small>{"YouTube Short" if v[2]=="short" else "YouTube"}</small></span></button>'
            for v in vids)
        others += f'<a href="{e(CHANNEL)}" target="_blank" rel="noopener noreferrer"><span class="vi">↗</span><span>More on YouTube<small>Subscribe for new trailers</small></span></a>'
        trailer = f'''
    <section class="sec" id="trailer">
      <div class="wrap">
        <div class="sec-head reveal"><p class="kicker">Watch</p><h2>{e(vt)}</h2></div>
        <div class="trailer-grid reveal">
          <button type="button" class="video{' vertical' if kind=='short' else ''}" id="player" data-yt="{e(vid)}" aria-label="Play {e(title)} — {e(vt)}">
            <img src="{e(thumb if kind != 'short' else g['shots'][0][0])}" alt="{e(title)} trailer thumbnail" loading="lazy">
            <span class="play">{PLAYICON}</span><span class="vcap">▶ {e(vt)}</span>
          </button>
          <div class="vlist">{others}</div>
        </div>
      </div>
    </section>'''

    feats = "".join(
        f'<article class="feat reveal" data-tilt="6"><span class="fi"><span>{e(f[0])}</span></span><h3>{e(f[1])}</h3><p>{e(f[2])}</p></article>'
        for f in g["features"])
    nums = "".join(f'<div class="num reveal"><b data-count="{n}">{n}</b><span>{e(l)}</span></div>' for n, l in g["numbers"])

    slides = "".join(
        f'<button type="button" class="car-slide" data-lb="{slug}" data-cap="{e(c)}"><figure><div class="frame"><img src="{e(s)}" alt="{e(title)} — {e(c)}" loading="lazy" draggable="false"></div><figcaption>{e(c)}</figcaption></figure></button>'
        for s, c in shots)

    spec = [("Platforms", platform_text(g)), ("Status", f'iOS: {ST_LABEL[g["ios_status"]]} · Android: {ST_LABEL[g["android_status"]]}')]
    spec += [f for f in g.get("facts", []) if f[0] not in ("Status", "Platforms")]
    spec.append(("Package", g.get("package", "")))
    spec_html = "".join(f"<dt>{e(k)}</dt><dd>{e(v)}</dd>" for k, v in spec if v)
    langs = "".join(f"<span>{e(l)}</span>" for l in LANGS)
    faq = "".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in g.get("faq", []))
    links = []
    if g.get("support"):
        links.append(f'<a class="btn btn-ghost btn-sm" href="{e(g["support"])}">{e(g.get("support_label", "Support & FAQ"))}</a>')
    if g.get("privacy"):
        links.append(f'<a class="btn btn-ghost btn-sm" href="{e(g["privacy"])}">Privacy policy</a>')
    if g.get("delete"):
        links.append(f'<a class="btn btn-ghost btn-sm" href="{e(g["delete"])}">Delete my data</a>')
    links.append(f'<a class="btn btn-ghost btn-sm" href="mailto:{EMAIL}?subject={e(title)}%20support">Email support</a>')

    more = "".join(
        f'<a href="{e(o["page"])}"><img src="{e(o["art"])}" alt="" loading="lazy"><span><em>{e(ST_LABEL[overall(o)])} · {e(o["genre"])}</em>{e(o["title"])}</span></a>'
        for o in all_games if o["slug"] != slug)

    alt_line = f'<p class="alt">{e(g["alt"])}</p>' if g.get("alt") else ""
    cta_line = "Free · " + " · ".join(f"{n} {l}" for n, l in g["numbers"][:2] if "language" not in l) + " · 15 languages"
    og = g["art"] if g["art"].startswith("img/") else g["art"].replace("../", "")
    og_url = "https://tacq.github.io/games/" + og if g["art"].startswith("img/") else "https://tacq.github.io/" + og

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>{e(title)} — {e(g["sub"])} | TACQ Games</title>
  <meta name="description" content="{e(desc)}">
  <link rel="canonical" href="https://tacq.github.io/games/{slug}.html">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{e(title)} — {e(g["sub"])}">
  <meta property="og:description" content="{e(g["blurb"])}">
  <meta property="og:image" content="{e(og_url)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="{e(g["icon"])}">
  <link rel="stylesheet" href="assets/gp.css">
  <link rel="stylesheet" href="{slug}/theme.css">
</head>
<body class="theme-{slug}" data-fx="{e(g.get("fx", "motes"))}">
  <a class="skip" href="#main">Skip to content</a>
  <canvas id="fx" aria-hidden="true"></canvas>
  <nav class="gp-nav" aria-label="{e(title)}">
    <div class="wrap">
      <a class="gp-back" href="./">← All games</a>
      <a class="gp-brand" href="#main"><img src="{e(g["icon"])}" alt="" width="32" height="32"><span>{e(title)}</span></a>
      <div class="gp-links">{"".join(nav_links)}</div>
      {nav_cta}
    </div>
  </nav>
  <main id="main">
    <header class="gp-hero{soft}">
      <div class="hero-bg" data-parallax="0.25" aria-hidden="true" data-bg="{e(hero_bg)}"></div>
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <div class="status-line">{status_pills(g)}</div>
          <p class="eyebrow">{e(g["sub"])}</p>
          <h1>{e(title)}</h1>
          {alt_line}
          <p class="tagline">{e(g["tagline"])}</p>
          <p class="lede">{e(g["blurb"])}</p>
          {stores(g)}
          <ul class="pills">{"".join(f"<li>{e(l)}</li>" for l in ["Free to play", "15 languages", "No account needed"] + ([ "Watch trailer ▸" ] if False else []))}</ul>
        </div>
        <div class="hero-art">
          <div class="art-card {art_mode}" data-tilt="10">
            <img src="{e(g["art"])}" alt="{e(title)} key art" fetchpriority="high">
            {'' if art_mode == 'wide' else f'<img class="icon-float" src="{e(g["icon"])}" alt="{e(title)} app icon">'}
          </div>
        </div>
      </div>
      <a class="scroll-cue" href="#{'trailer' if main_v else 'features'}">Scroll</a>
    </header>
{trailer}
    <section class="sec" id="features">
      <div class="wrap">
        <div class="sec-head reveal"><p class="kicker">How it plays</p><h2>{e(g["tagline"])}</h2><p>{e(g["sub"])} — built for quick sessions, fair play and offline fun.</p></div>
        <div class="feat-grid">{feats}</div>
        <div class="numbers">{nums}</div>
      </div>
    </section>

    <section class="sec" id="try">
      <div class="wrap toy-wrap">
        <div class="sec-head reveal"><p class="kicker">Try it right here</p><h2>{e(g["toy_title"])}</h2><p>{e(g["toy_text"])}</p><p class="note">A tiny browser toy inspired by the game — the real thing has much more.</p></div>
        {widget_html(g)}
      </div>
    </section>

    <section class="sec" id="screens">
      <div class="wrap"><div class="sec-head center reveal"><p class="kicker">Screenshots</p><h2>A closer look</h2><p>Drag, swipe or use the arrows. Tap any shot to view it full-screen.</p></div></div>
      <div class="carousel reveal">
        <div class="car-track{' landscape' if landscape else ''}">{slides}</div>
        <div class="car-ctl"><button type="button" class="car-prev" aria-label="Previous screenshot">‹</button><div class="car-dots"></div><button type="button" class="car-next" aria-label="Next screenshot">›</button></div>
      </div>
    </section>

    <section class="sec" id="info">
      <div class="wrap facts">
        <div class="panel reveal">
          <h3>Game info</h3>
          <dl class="spec">{spec_html}</dl>
          <h3 class="langs-h">Plays in 15 languages</h3>
          <div class="langs">{langs}</div>
        </div>
        <div class="panel faq reveal">
          <h3>Support &amp; FAQ</h3>
          {faq}
          <div class="links">{"".join(links)}</div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="wrap reveal">
        <h2>{"Play " + e(title.split(":")[0]) + " today" if st == "live" else e(title.split(":")[0]) + " is " + ST_LABEL[st].lower()}</h2>
        <p>{e(cta_line)}</p>
        {stores(g)}
      </div>
    </section>

    <section class="sec more-sec">
      <div class="wrap">
        <div class="sec-head reveal"><p class="kicker">More from TACQ Games</p><h2>Keep playing</h2></div>
        <div class="more">{more}</div>
      </div>
    </section>
  </main>
  <footer>
    <div class="wrap">
      <span>© <span data-year>2026</span> TACQ Games · Renlong Zhang</span>
      <nav aria-label="Footer"><a href="./">All games</a>{f'<a href="{e(g["privacy"])}">Privacy</a>' if g.get("privacy") else ''}<a href="{e(CHANNEL)}" target="_blank" rel="noopener noreferrer">YouTube</a><a href="mailto:{EMAIL}">Contact</a><a href="../">Developer home</a></nav>
    </div>
  </footer>
  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot viewer" hidden>
    <button type="button" class="lb-close" aria-label="Close">×</button>
    <button type="button" class="lb-prev" aria-label="Previous">‹</button>
    <img class="lb-img" alt="">
    <button type="button" class="lb-next" aria-label="Next">›</button>
    <p class="lb-cap"></p>
  </div>
  <script src="assets/gp.js"></script>
</body>
</html>
'''


# ---------------------------------------------------------------- hub
def card(g):
    st = overall(g)
    genre = g["genre"]
    plats = []
    for k, lab, icon in (("ios_status", "App Store", APPLE), ("android_status", "Google Play", PLAY)):
        s = g[k]
        plats.append(f'<span class="plat {"on" if s == "live" else "off"}" title="{lab}: {e(ST_LABEL[s])}">{icon}{lab}<em>{"Live" if s == "live" else ST_LABEL[s]}</em></span>')
    pf = " ".join(p for p, k in (("ios", "ios_status"), ("android", "android_status")) if g[k] == "live")
    preview = f' data-preview="{e(g["preview"])}"' if g.get("preview") else ""
    chips = g.get("chips") or [f"{n} {l}" for n, l in g.get("numbers", [])[:3]]
    return f'''<a class="gcard reveal" href="{e(g["page"])}" data-status="{st}" data-genre="{e(genre)}" data-platforms="{pf}" data-name="{e((g["title"] + " " + g.get("alt", "") + " " + genre + " " + g["sub"]).lower())}" data-accent="{e(g["accent"])}" data-tilt="7"{preview}>
        <div class="gc-art"><img src="{e(g["art"])}" alt="{e(g["title"])} key art" loading="lazy"><span class="ribbon {st}">{e(ST_LABEL[st])}</span></div>
        <div class="gc-body">
          <div class="gc-head"><img class="gc-icon" src="{e(g["icon"])}" alt="" width="54" height="54" loading="lazy"><div><h3>{e(g["title"])}</h3><p class="gc-sub">{e(g["sub"])}</p></div></div>
          <p class="gc-blurb">{e(g["blurb"])}</p>
          <div class="gc-chips">{"".join(f"<span>{e(c)}</span>" for c in chips)}</div>
          <div class="gc-plats">{"".join(plats)}</div>
          <span class="gc-go">Open game page <b>→</b></span>
        </div>
      </a>'''


def hub(games):
    live = [g for g in games if overall(g) == "live"]
    soon = [g for g in games if overall(g) != "live"]
    order = live + soon
    genres = sorted({g["genre"] for g in games})

    slides = []
    for i, g in enumerate(live):
        v = (g.get("videos") or [None])[0]
        btns = stores(g)
        trailer = (f'<button type="button" class="btn btn-ghost" data-ytm="{e(v[0])}" data-short="{1 if v[2]=="short" else 0}">{YT} Watch trailer</button>' if v else "")
        slides.append(f'''<article class="spot{' on' if i == 0 else ''}" data-accent="{e(g["accent"])}" aria-roledescription="slide" aria-label="{i+1} of {len(live)}: {e(g["title"])}">
          <div class="spot-bg" data-bg="{e(g["art"])}" aria-hidden="true"></div>
          <div class="wrap spot-grid">
            <div class="spot-copy">
              <div class="spot-tags">{status_pills(g)}<span class="genre">{e(g["genre"])}</span></div>
              <h2>{e(g["title"])} <span>{e(g.get("alt", ""))}</span></h2>
              <p>{e(g["blurb"])}</p>
              {btns}
              <div class="spot-actions"><a class="btn btn-main" href="{e(g["page"])}">Explore game →</a>{trailer}</div>
            </div>
            <a class="spot-art" href="{e(g["page"])}" data-tilt="8" tabindex="-1"><img src="{e(g["art"])}" alt="{e(g["title"])} key art"><img class="spot-icon" src="{e(g["icon"])}" alt=""></a>
          </div>
        </article>''')
    dots = "".join(f'<button type="button" class="spot-dot{" on" if i == 0 else ""}" aria-label="Show {e(g["title"])}"><i></i></button>' for i, g in enumerate(live))

    videos = []
    for g in games:
        for v in g.get("videos") or []:
            videos.append((g, v))
    long_v = [x for x in videos if x[1][2] != "short"]
    shorts = [x for x in videos if x[1][2] == "short"]
    reel = "".join(
        f'''<button type="button" class="reel reveal" data-ytm="{e(v[0])}" data-short="0" aria-label="Play {e(g["title"])} — {e(v[1])}">
          <span class="reel-thumb"><img src="https://i.ytimg.com/vi/{e(v[0])}/hqdefault.jpg" alt="" loading="lazy"><span class="reel-play">{PLAYICON}</span></span>
          <span class="reel-meta"><img src="{e(g["icon"])}" alt="" width="34" height="34" loading="lazy"><span><b>{e(g["title"])}</b><small>{e(v[1])}</small></span></span>
        </button>''' for g, v in long_v)
    shorts_html = "".join(
        f'''<button type="button" class="short" data-ytm="{e(v[0])}" data-short="1" aria-label="Play {e(g["title"])} short — {e(v[1])}">
          <img src="https://i.ytimg.com/vi/{e(v[0])}/hqdefault.jpg" alt="" loading="lazy"><span class="reel-play">{PLAYICON}</span><span class="short-cap"><b>{e(g["title"])}</b>{e(v[1])}</span>
        </button>''' for g, v in shorts)

    def cell(g, k, url):
        s = g[k]
        if s == "live" and url:
            return f'<a class="cell live" href="{e(url)}" target="_blank" rel="noopener noreferrer">● Live</a>'
        return f'<span class="cell {"dev" if s == "dev" else "soon"}">○ {e(ST_LABEL[s])}</span>'
    rows = "".join(
        f'''<tr data-status="{overall(g)}"><th scope="row"><a href="{e(g["page"])}"><img src="{e(g["icon"])}" alt="" width="32" height="32" loading="lazy">{e(g["title"])}</a></th>
          <td>{cell(g, "ios_status", g.get("ios"))}</td><td>{cell(g, "android_status", g.get("android"))}</td>
          <td>{f'<button type="button" class="cell vid" data-ytm="{e(g["videos"][0][0])}" data-short="{1 if g["videos"][0][2]=="short" else 0}">▶ Watch</button>' if g.get("videos") else '<span class="cell muted">—</span>'}</td>
          <td><a class="cell page" href="{e(g["page"])}">Open →</a></td></tr>''' for g in order)

    privacy = " · ".join(f'<a href="{e(g["privacy"])}">{e(g["title"].split(":")[0])}</a>' for g in order if g.get("privacy"))
    genre_chips = "".join(f'<button type="button" class="chip" data-genre="{e(x)}" aria-pressed="false">{e(x)}</button>' for x in genres)
    n_live, n_soon = len(live), len(soon)
    n_vid = len(videos)

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>TACQ Games — Original Mobile Games for iOS &amp; Android</title>
  <meta name="description" content="Official catalog of TACQ Games: {n_live} games out now on the App Store and Google Play — {e(", ".join(g["title"] for g in live))} — plus {n_soon} upcoming titles, trailers and screenshots.">
  <meta name="theme-color" content="#07080f">
  <link rel="canonical" href="https://tacq.github.io/games/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="TACQ Games — Original Mobile Games">
  <meta property="og:description" content="Free, offline-friendly mobile games for iOS &amp; Android — trailers, screenshots and upcoming releases.">
  <meta property="og:url" content="https://tacq.github.io/games/">
  <meta property="og:image" content="https://tacq.github.io/games/lumi-keepers/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="games.css">
</head>
<body>
  <a class="skip" href="#library">Skip to games</a>
  <canvas id="fx" aria-hidden="true"></canvas>
  <header class="nav">
    <div class="wrap nav-in">
      <a class="brand" href="./" aria-label="TACQ Games home"><span class="mark">TQ</span><span>TACQ <em>GAMES</em></span></a>
      <nav class="links" aria-label="Sections"><a href="#library">Games</a><a href="#trailers">Trailers</a><a href="#availability">Availability</a><a href="#studio">Studio</a></nav>
      <div class="nav-act"><a class="home" href="../">← Renlong</a><a class="btn btn-yt btn-sm" href="{CHANNEL}" target="_blank" rel="noopener noreferrer">{YT}<span>YouTube</span></a></div>
    </div>
  </header>

  <main>
    <section class="spotlight" aria-roledescription="carousel" aria-label="Games out now">
      {"".join(slides)}
      <div class="wrap spot-ctl"><div class="spot-dots">{dots}</div><span class="spot-hint">Out now on mobile</span></div>
    </section>

    <section class="stats wrap" aria-label="Studio numbers">
      <div class="stat reveal"><b data-count="{n_live}">{n_live}</b><span>games out now</span></div>
      <div class="stat reveal"><b data-count="{n_soon}">{n_soon}</b><span>coming soon</span></div>
      <div class="stat reveal"><b data-count="15">15</b><span>languages</span></div>
      <div class="stat reveal"><b data-count="{n_vid}">{n_vid}</b><span>trailers &amp; shorts</span></div>
    </section>

    <section class="sec" id="library">
      <div class="wrap">
        <div class="sec-head"><div><p class="kicker">The library</p><h2>Every TACQ game</h2><p class="sub">Search, filter, and hover a card to bring it to life. Each game has its own page in its own art style.</p></div></div>
        <div class="toolbar" role="search">
          <label class="search"><span aria-hidden="true">⌕</span><input type="search" id="q" placeholder="Search games, genres…" aria-label="Search games" autocomplete="off"><kbd>/</kbd></label>
          <div class="chips" role="group" aria-label="Release status">
            <button type="button" class="chip on" data-status="all" aria-pressed="true">All <i>{len(games)}</i></button>
            <button type="button" class="chip" data-status="live" aria-pressed="false">Out now <i>{n_live}</i></button>
            <button type="button" class="chip" data-status="soon" aria-pressed="false">Coming soon <i>{sum(1 for g in games if overall(g) == "soon")}</i></button>
            <button type="button" class="chip" data-status="dev" aria-pressed="false">In development <i>{sum(1 for g in games if overall(g) == "dev")}</i></button>
          </div>
          <div class="chips" role="group" aria-label="Platform">
            <button type="button" class="chip" data-platform="ios" aria-pressed="false">{APPLE} iOS</button>
            <button type="button" class="chip" data-platform="android" aria-pressed="false">{PLAY} Android</button>
          </div>
          <div class="chips genres" role="group" aria-label="Genre">{genre_chips}</div>
        </div>
        <p class="result" id="result" aria-live="polite">Showing all {len(games)} games</p>
        <div class="grid" id="grid">{"".join(card(g) for g in order)}</div>
        <p class="empty" id="empty" hidden>No games match — try clearing a filter.</p>
      </div>
    </section>

    <section class="sec" id="trailers">
      <div class="wrap">
        <div class="sec-head"><div><p class="kicker">YouTube showcase</p><h2>Trailers &amp; gameplay</h2><p class="sub">Play right here, no need to leave the page.</p></div><a class="btn btn-yt" href="{CHANNEL}" target="_blank" rel="noopener noreferrer">{YT} Subscribe</a></div>
        <div class="reels">{reel}</div>
        {f'<h3 class="shorts-h">Shorts</h3><div class="shorts">{shorts_html}</div>' if shorts else ''}
      </div>
    </section>

    <section class="sec" id="availability">
      <div class="wrap">
        <div class="sec-head"><div><p class="kicker">Where to play</p><h2>Platform availability</h2><p class="sub">Store status checked against App Store Connect and Google Play Console · {VERIFIED}.</p></div></div>
        <div class="table-wrap reveal"><table class="avail">
          <thead><tr><th scope="col">Game</th><th scope="col">App Store</th><th scope="col">Google Play</th><th scope="col">Trailer</th><th scope="col">Page</th></tr></thead>
          <tbody>{rows}</tbody>
        </table></div>
      </div>
    </section>

    <section class="sec" id="studio">
      <div class="wrap studio">
        <div class="reveal"><p class="kicker">Studio philosophy</p><h2>Built for players first</h2><p class="sub">TACQ Games is an independent mobile studio by Renlong Zhang, making original action, puzzle, mystery and strategy games with Godot.</p>
          <a class="btn btn-main" href="mailto:{EMAIL}">Contact the studio</a></div>
        <div class="pillars">
          <div class="pillar reveal" data-tilt="6"><b>✈</b><h3>Offline-ready</h3><p>No mandatory sign-ins or always-online DRM. Saves live on your device and games launch fast anywhere.</p></div>
          <div class="pillar reveal" data-tilt="6"><b>✦</b><h3>Fair play</h3><p>Original mechanics, tactile game feel and player-friendly monetization — never ads in the middle of play.</p></div>
          <div class="pillar reveal" data-tilt="6"><b>◎</b><h3>15 languages</h3><p>Full localization from English, 中文 and 日本語 to Türkçe, ไทย and Tiếng Việt.</p></div>
        </div>
      </div>
    </section>
  </main>

  <footer class="foot">
    <div class="wrap">
      <div><a class="brand" href="./"><span class="mark">TQ</span><span>TACQ <em>GAMES</em></span></a><p>© <span data-year>2026</span> TACQ Games · Renlong Zhang</p></div>
      <p class="priv">Privacy: {privacy}</p>
      <nav aria-label="Footer"><a href="../">Developer home</a><a href="{CHANNEL}" target="_blank" rel="noopener noreferrer">YouTube</a><a href="mailto:{EMAIL}">Email</a><a href="../privacy.html">Site privacy</a></nav>
    </div>
  </footer>

  <div class="vmodal" id="vmodal" role="dialog" aria-modal="true" aria-label="Video player" hidden>
    <div class="vbox"><button type="button" class="vclose" aria-label="Close video">×</button><div class="vframe" id="vframe"></div></div>
  </div>
  <script src="assets/gp.js"></script>
  <script src="games.js"></script>
</body>
</html>
'''


def main():
    for g in GAMES:
        if not g.get("custom"):
            g["page"] = g["slug"] + ".html"
    for g in GAMES:
        if not g.get("custom"):
            with open(os.path.join(ROOT, g["page"]), "w", encoding="utf-8") as f:
                f.write(detail(g, GAMES))
            print("wrote", g["page"])
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(hub(GAMES))
    print("wrote index.html")


if __name__ == "__main__":
    main()
