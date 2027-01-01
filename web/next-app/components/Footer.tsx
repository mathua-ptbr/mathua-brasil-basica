'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useState } from 'react'
import { SITE_URL } from '../lib/site'

interface FooterProps {
  className?: string
}

// The pool the footer draws its backdrop from.
//
// Real artwork, and an <img> rather than a CSS background. That is the whole
// technique: `width: 100%; height: auto` lets the picture set its own height from
// its bytes, so nothing is cropped, nothing is stretched, and nothing has to know
// the aspect ratio in advance. A background image cannot do this -- it has no
// intrinsic size, so the box must be given a height, and the two available
// choices are `cover`, which crops, and a percentage, which distorts.
//
// Each entry carries two pictures, because a landscape print shown across a
// phone is a letterbox slot 90px tall, and a portrait print shown across a
// desktop is a tall thin strip with dead space either side. `<picture>` with a
// `max-width: 639px` source swaps between them. The pairing is arbitrary and can
// be reshuffled freely; what matters is that both halves are usable at the
// breakpoint that selects them.
//
// `tone` is a property of the picture, not of the page. Every word of the footer
// is drawn on top of the artwork in both themes, so the ink has to suit the
// artwork -- a pale print takes dark text, a deep one takes light -- and the page
// theme has no say in it. It is declared per variant because the two pictures of
// one entry can be opposites: the coastal town is cream, the blue field is not.
//
// Desktop ratios are 2.6:1 by design so the footer's height does not change from
// visit to visit. At the original 16:9 it was a full screen of artwork -- 810px at
// 1440 -- and the empty sky above the ridgeline was most of that. Mobile ratios
// deliberately are not uniform: the portrait set ranges from 9:16 to 2:3, and
// normalising it would mean cropping the two outliers.
//
// Three desktop pictures since 2026-10-18: the harbour, and two blue-and-cream
// coastal engravings added at the owner's request. They are dealt out over the
// six entries, two each, so every print is equally likely and every entry keeps
// its own portrait -- a phone still rotates through six pictures.
//
// All three are pale, so `tone` stays light on desktop and the ink does not change
// with the pick. The two newer prints were measured over the nav band after the
// scrim and came out better than the harbour print did (muted ink, 5th percentile:
// 7.35 and 5.42 against 4.73), so the two bands above carry them without a corner
// layer.
//
// PROVENANCE (mathua-ptbr): the unresolved upstream prints were replaced with
// original MIT-licensed SVGs (see THIRD_PARTY_NOTICES.md). The contract
// `test/footerArt.test.tsx` enforces that each file exists, declares its real
// dimensions, and carries a tone.
export interface FooterArtVariant {
  file: string
  width: number
  height: number
  tone: 'light' | 'dark'
}

export interface FooterArt {
  desktop: FooterArtVariant
  mobile: FooterArtVariant
}

export const FOOTER_ART: FooterArt[] = [
  {
    desktop: { file: '/footer/desktop-sine.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-sine.svg', width: 1080, height: 1920, tone: 'light' },
  },
  {
    desktop: { file: '/footer/desktop-sine.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-coast.svg', width: 675, height: 1200, tone: 'light' },
  },
  {
    desktop: { file: '/footer/desktop-arcs.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-field.svg', width: 638, height: 1140, tone: 'dark' },
  },
  {
    desktop: { file: '/footer/desktop-arcs.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-arcs.svg', width: 816, height: 1456, tone: 'dark' },
  },
  {
    desktop: { file: '/footer/desktop-lattice.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-clouds.svg', width: 1290, height: 2580, tone: 'light' },
  },
  {
    desktop: { file: '/footer/desktop-lattice.svg', width: 1672, height: 643, tone: 'light' },
    mobile: { file: '/footer/mobile-lattice.svg', width: 723, height: 1076, tone: 'dark' },
  },
]


// Every word here is drawn on the artwork, so the ink comes from the picture's
// tone rather than from the page theme.
// Full ink, not 80 percent. The mono face is 12px with hairline strokes, and
// fading it to 80 percent over an engraving is what made the links look washed
// out even where the scrim covered them. Hover adds an underline instead of
// fading the text, so the resting state keeps the full contrast. The floor fade
// below supplies the background; the links themselves carry no tint.
const linkClass = 'inline-block underline-offset-4 transition-colors hover:underline hover:decoration-1'
const headingClass = 'font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--footer-ink-muted)]'

// The credits strip names each license the shipped content carries, not only the software.
// Lesson content is CC BY-NC 4.0 from Algebrica and CC BY-NC-SA 4.0 from OpenStax: both require
// attribution, and neither is MIT, so each gets its own line. The glossary draws on OpenStax,
// DLMF and others without reusing their text. A short line cannot carry title, author, source
// and license for every source, so the line names them and "Licenses" links to /licenses, which
// renders THIRD_PARTY_NOTICES.md in full.
const CREDITS = [
  'Código: Licença MIT',
  'Avatares por DiceBear',
  'Aulas: Algebrica (CC BY-NC 4.0)',
  'Aulas: OpenStax (CC BY-NC-SA 4.0)',
  'Aulas: ORCCA (CC BY 4.0)',
  'Glossário: OpenStax, DLMF e outros',
]

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// Picks one entry from FOOTER_ART, once per app load.
//
// A layout effect on the client, a passive one on the server, which has no layout
// to read. useLayoutEffect rather than useEffect so the swap lands before the
// browser paints and the footer never flashes the wrong artwork on the way to the
// right one. The pick happens in the effect and never during render:
// Math.random() in render would disagree with the server's markup and fail
// hydration.
function useFooterArt(): FooterArt {
  const [art, setArt] = useState<FooterArt>(FOOTER_ART[0])

  useIsomorphicLayoutEffect(() => {
    setArt(FOOTER_ART[Math.floor(Math.random() * FOOTER_ART.length)])
  }, [])

  return art
}

export default function Footer({ className = '' }: FooterProps) {
  const art = useFooterArt()
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  useEffect(() => {
    if (shareStatus === 'idle') return
    const timer = window.setTimeout(() => setShareStatus('idle'), 2200)
    return () => window.clearTimeout(timer)
  }, [shareStatus])

  async function shareMathua() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Mathua Brasil',
          text: 'Aprenda matemática com o Mathua Brasil (pt-BR).',
          url: SITE_URL,
        })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(SITE_URL)
      setShareStatus('copied')
    } catch {
      setShareStatus('error')
    }
  }

  return (
    <footer
      // Two tones, not one. The desktop and mobile pictures are chosen by the
      // same entry and can be opposites -- cream above, deep blue below -- so the
      // ink has to change with the breakpoint. globals.css reads these in the
      // matching media query.
      data-tone-desktop={art.desktop.tone}
      data-tone-mobile={art.mobile.tone}
      // The footer is a separate region, not the last row of the page. 10px
      // read as a collapsed border, so the gap is now a real margin that holds
      // on every page. The shell grows the content above rather than making
      // this margin auto, so a short page still pins the footer to the bottom.
      className={`footer relative mt-12 border-t border-mathua-border sm:mt-16 ${className}`}
    >
      {/* Artwork and text share one grid cell. The row is max(image, content):
          the picture sets the height when it is the taller of the two, and the
          content sets it when the text is -- so text can never be clipped or
          overflow invisibly, whatever the viewport or the type size. A
          position:absolute overlay would have no such floor. */}
      {/* aria-hidden sits on the <img>, not the <picture>: the container has no
          ARIA role of its own, and the empty alt is what actually marks it
          decorative. */}
      <picture className="footer-art pointer-events-none">
        <source
          media="(max-width: 639px)"
          srcSet={art.mobile.file}
          width={art.mobile.width}
          height={art.mobile.height}
        />
        <img
          src={art.desktop.file}
          alt=""
          aria-hidden="true"
          width={art.desktop.width}
          height={art.desktop.height}
          loading="lazy"
          decoding="async"
          className="footer-art-img"
        />
      </picture>

      {/* Light for dark ink, dark for light ink. Only the top and bottom bands
          get it: every word of the footer sits in one of those two, so the middle
          of the print -- the part with no text over it -- is left alone. A scrim
          across the whole picture would tint the artwork, which is the thing
          being avoided by not filtering it. */}
      <div aria-hidden="true" className="footer-scrim pointer-events-none" />

      <div className="footer-content">
        <div className="flex flex-col gap-3 border-b border-[var(--footer-rule)] pb-4">
          <nav aria-labelledby="footer-learn" className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-6">
            <h2 id="footer-learn" className={`${headingClass} sm:w-24 sm:shrink-0`}>Aprender</h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
              <li><Link href="/learn" className={linkClass}>Aprender</Link></li>
              <li><Link href="/domains" className={linkClass}>Domínios</Link></li>
              <li><Link href="/leaderboard" className={linkClass}>Ranking</Link></li>
              <li><Link href="/graph" className={linkClass}>Grafo de conceitos</Link></li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-resources" className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-6">
            <h2 id="footer-resources" className={`${headingClass} sm:w-24 sm:shrink-0`}>Recursos</h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
              <li><Link href="/how-it-works" className={linkClass}>Como funciona</Link></li>
              <li><Link href="/docs" className={linkClass}>Contribuir</Link></li>
              <li><Link href="/contact" className={linkClass}>Contato (instância)</Link></li>
              <li>
                <a
                  href="https://github.com/mathua-ptbr/mathua-brasil-basica"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  GitHub (pt-BR)
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="w-full">
          <div className="font-sans text-lg">Mathua Brasil (pt-BR)</div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--footer-ink-muted)]">
            Plataforma aberta e adaptativa de ensino de matemática em português.
            Fork comunitário independente do{' '}
            <a
              href="https://github.com/chuma-beep/mathua"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:no-underline"
            >
              Mathua
            </a>{' '}
            (MIT), voltado a estudantes do Ensino Fundamental, Ensino Médio e ENEM,
            sem afiliação ou suporte oficial do projeto original.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <a
              href="https://github.com/mathua-ptbr/mathua-brasil-basica"
              target="_blank"
              rel="noreferrer"
              className="inline-block border border-current px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors hover:bg-white/10"
            >
              Fork pt-BR no GitHub
            </a>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <button
                type="button"
                onClick={shareMathua}
                className="inline-flex min-h-[32px] items-center justify-center bg-mathua-blue px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-mathua-blue-hover"
              >
                {shareStatus === 'copied'
                  ? 'Link copiado'
                  : shareStatus === 'error'
                    ? 'Falha ao copiar'
                    : 'Compartilhar'}
              </button>
              <span className="text-sm text-[var(--footer-ink-muted)]">
                Conhece alguém que quer aprender? Compartilhe o Mathua Brasil.
              </span>
              <span className="sr-only" aria-live="polite">
                {shareStatus === 'copied'
                  ? 'Link copiado'
                  : shareStatus === 'error'
                    ? 'Falha ao copiar'
                    : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="footer-credits border-t pt-5 font-mono text-[10px] opacity-80">
          {CREDITS.map(credit => (
            <span key={credit} className="after:ml-3 after:content-['·']">
              {credit}
            </span>
          ))}
          <Link href="/licenses" className="underline hover:no-underline">
            Licenças
          </Link>
          {' · '}
          <Link href="/privacy" className="underline hover:no-underline">
            Privacidade
          </Link>
        </div>
      </div>
    </footer>
  )
}
