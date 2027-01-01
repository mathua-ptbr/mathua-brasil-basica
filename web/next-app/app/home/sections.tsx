'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LOGIN_HERO } from '../../lib/loginHero'
import { FEATURED_FIGURES } from '../../lib/featuredFigures'
import VisualFigure from '../../components/visual/VisualFigure'
import { API_BASE, getConfig, googleOneTap } from '../../lib/api'
import { establishSession } from '../../lib/auth'
import { conceptCount, domainCounts, domainLabels, domainOrder } from './data'

// The homepage keeps the drawing and the type of the rest of the app. The
// landing page is the one place with a painting, so the buttons on it carry a
// white hairline and every other control keeps the themed border.

const CTA_PRIMARY =
  'inline-flex min-h-[44px] items-center justify-center bg-mathua-blue px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-mathua-blue-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mathua-blue'

const CTA_GHOST_ON_ART =
  'group relative inline-flex min-h-[44px] items-center justify-center overflow-hidden border border-white/45 bg-transparent px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:border-mathua-border lg:text-mathua-primary lg:hover:border-mathua-blue lg:focus-visible:outline-mathua-blue'

function GhostLabel({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-mathua-blue transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
      />
      <span className="relative group-hover:text-white">{children}</span>
    </>
  )
}

interface GoogleAccounts {
  initialize: (options: {
    client_id: string
    callback: (response: { credential?: string }) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
  }) => void
  prompt: () => void
}

interface GoogleWindow extends Window {
  google?: { accounts?: { id?: GoogleAccounts } }
}

/**
 * The Learn call to action opens this panel instead of navigating straight
 * away. Google One Tap is destroyed by a navigation and can be suppressed by
 * FedCM, so the prompt has to run on the page that shows it. The panel always
 * keeps a guest link, which is the path that cannot fail.
 */
function StartPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [prompted, setPrompted] = useState(false)
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    let cancelled = false

    async function start() {
      try {
        const cfg = await getConfig()
        const clientID = (cfg?.google_client_id || '').trim()
        if (!clientID || cancelled) return
        const src = 'https://accounts.google.com/gsi/client'
        if (!document.querySelector(`script[src="${src}"]`)) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script')
            script.src = src
            script.async = true
            script.defer = true
            script.onload = () => resolve()
            script.onerror = () => reject(new Error('gis unavailable'))
            document.head.appendChild(script)
          })
        }
        if (cancelled) return
        const g = (window as GoogleWindow).google
        if (!g?.accounts?.id) return
        g.accounts.id.initialize({
          client_id: clientID,
          callback: async (resp) => {
            if (!resp?.credential) return
            setBusy(true)
            try {
              const data = await googleOneTap(resp.credential)
              await establishSession(data.token, {
                student_id: data.student_id,
                name: data.name,
                username: '',
                concepts_mastered: 0,
                current_streak: 0,
                level: 'Iniciante',
                diagnostic_completed: data.diagnostic_completed,
              })
              router.push('/learn')
            } catch {
              setBusy(false)
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        })
        g.accounts.id.prompt()
        setPrompted(true)
      } catch {
        // One Tap is optional. The two links below are the working paths.
      }
    }

    void start()
    return () => {
      cancelled = true
    }
  }, [router])

  return (
    <div className="reveal mt-6 border border-mathua-border bg-mathua-bg p-4 sm:p-5" data-testid="start-panel">
      <p className="font-mono text-[10px] uppercase tracking-wide text-mathua-muted">Começar a estudar</p>
      <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-mathua-secondary">
        {busy
          ? 'Entrando…'
          : prompted
            ? 'Escolha uma conta na janela do Google ou continue como visitante.'
            : 'Entre com Google para manter seu progresso em todos os dispositivos ou comece como visitante.'}
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <a
          href={`${API_BASE}/api/auth/google/login?return=${encodeURIComponent('/learn')}`}
          className="inline-flex min-h-[44px] items-center justify-center border border-mathua-blue px-5 text-sm font-medium text-mathua-blue transition-colors hover:bg-mathua-blue-faint"
        >
          Continuar com Google
        </a>
        <Link
          href="/learn"
          className="inline-flex min-h-[44px] items-center justify-center px-5 text-sm font-medium text-mathua-secondary underline-offset-4 hover:text-mathua-primary hover:underline"
        >
          Continuar como visitante
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto min-h-[44px] px-2 font-mono text-[11px] text-mathua-muted hover:text-mathua-primary"
        >
          Fechar
        </button>
      </div>
      <p className="mt-3 font-mono text-[10px] text-mathua-muted">Não precisa de conta. O progresso fica neste dispositivo.</p>
    </div>
  )
}

export function HeroSection() {
  const [panelOpen, setPanelOpen] = useState(false)
  return (
    <section className="group/hero relative isolate overflow-hidden border-b border-mathua-division lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:gap-10">
      <div
        aria-hidden="true"
        className="hero-art-in absolute inset-x-0 bottom-0 top-4 overflow-hidden lg:relative lg:bottom-auto lg:top-auto lg:order-2 lg:my-8 lg:aspect-[4/5] lg:w-full"
      >
        <img
          src={LOGIN_HERO.file}
          width={LOGIN_HERO.width}
          height={LOGIN_HERO.height}
          loading="eager"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-center transition-transform duration-700 ease-out group-hover/hero:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/hero:scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/55 lg:hidden" />
      </div>
      <div className="relative max-w-[64ch] px-4 py-12 [text-shadow:0_1px_14px_rgba(0,0,0,0.45)] md:py-16 lg:order-1 lg:px-0 lg:[text-shadow:none]">
        <div className="section-label">( 01 · Apresentação )</div>
        <h1
          className="reveal mt-5 max-w-[34ch] text-balance font-serif text-[clamp(1.5rem,2.8vw,2.15rem)] font-normal leading-[1.3] tracking-tight text-white lg:text-mathua-primary"
          style={{ transitionDelay: '80ms' }}
        >
          O Mathua se adapta ao que você já sabe na matemática, reforça o que ainda falta e garante que você
          domine a base antes de avançar.
        </h1>
        <div className="reveal mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center" style={{ transitionDelay: '240ms' }}>
          <button
            type="button"
            onClick={() => setPanelOpen((open) => !open)}
            aria-expanded={panelOpen}
            aria-controls="start-panel"
            className={CTA_PRIMARY}
          >
            Começar grátis
          </button>
          <a href="#how-learning-works" className={CTA_GHOST_ON_ART}>
            <GhostLabel>Veja como funciona</GhostLabel>
          </a>
        </div>
        <p className="reveal mt-4 font-mono text-[11px] text-mathua-blue" style={{ transitionDelay: '320ms' }}>
          Não precisa de conta. O progresso fica neste dispositivo.
        </p>
        <div id="start-panel">
          {panelOpen && <StartPanel onClose={() => setPanelOpen(false)} />}
        </div>
      </div>
    </section>
  )
}

const PRACTICE = {
  question: 'Quanto é 7 × 8?',
  options: [54, 56, 58, 64],
  answer: 56,
  working: '7 × 8 = 56. Na tabuada do 7, o oitavo passo chega a 56.',
}

/** A real question, answered locally, in the same markup as a lesson card. */
export function PracticePreview() {
  const [picked, setPicked] = useState<number | null>(null)
  const correct = picked === PRACTICE.answer
  return (
    <section data-reveal className="border-b border-mathua-division py-16" aria-labelledby="practice-heading">
      <div className="section-label">( 02 · Uma sessão real, não uma captura de tela )</div>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10">
        <div className="border border-mathua-border bg-mathua-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase text-mathua-muted">
            <span>Prática · aritmética</span>
            <span>Exemplo</span>
          </div>
          <h2 id="practice-heading" className="mt-3 font-serif text-xl text-mathua-primary sm:text-2xl">
            {PRACTICE.question}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {PRACTICE.options.map((option) => {
              const chosen = picked === option
              const isAnswer = option === PRACTICE.answer
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPicked(option)}
                  className={
                    'min-h-[44px] border px-4 font-mono text-sm transition-colors ' +
                    (picked === null
                      ? 'border-mathua-border text-mathua-primary hover:border-mathua-blue hover:text-mathua-blue'
                      : chosen && isAnswer
                        ? 'border-mathua-blue bg-mathua-blue-faint text-mathua-blue'
                        : chosen
                          ? 'border-mathua-red text-mathua-red'
                          : isAnswer
                            ? 'border-mathua-blue text-mathua-blue'
                            : 'border-mathua-border text-mathua-muted')
                  }
                >
                  {option}
                </button>
              )
            })}
          </div>
          <div aria-live="polite" className="mt-4 min-h-[48px]">
            {picked !== null && (
              <p className={'text-[13px] leading-relaxed ' + (correct ? 'text-mathua-primary' : 'text-mathua-secondary')}>
                <span className="font-mono text-[10px] uppercase text-mathua-muted">{correct ? 'Correto · ' : 'Ainda não · '}</span>
                {PRACTICE.working}
              </p>
            )}
          </div>
        </div>
        <div className="border border-mathua-border bg-mathua-surface p-5">
          <p className="font-mono text-[10px] uppercase text-mathua-muted">Progresso no conceito</p>
          <p className="mt-2 text-sm text-mathua-primary">Tabuada de multiplicação</p>
          <div className="mt-4 h-1.5 w-full bg-mathua-division" role="img" aria-label="Domínio: 4 de 5 verificações">
            <div
              className={'h-full bg-mathua-blue transition-[width] duration-300 ' + (correct ? 'w-full' : 'w-4/5')}
            />
          </div>
          <p className="mt-2 font-mono text-[10px] text-mathua-muted">{correct ? '5 de 5 verificações' : '4 de 5 verificações'}</p>
          <p className="mt-4 text-[12px] leading-relaxed text-mathua-secondary">
            Um conceito é dominado com base em evidências recentes: acerto, velocidade, variedade e tempo desde a última tentativa.
          </p>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Estudar', body: 'Uma aula curta apresenta a ideia e resolve um exemplo. A figura e a álgebra ficam na mesma tela.' },
  { title: 'Praticar', body: 'Os exercícios são gerados dinamicamente para cada conceito, então não dá para decorar um conjunto fixo de respostas.' },
  { title: 'Dominar', body: 'O domínio exige uma sequência de acertos na velocidade-alvo, em diferentes formas da mesma ideia.' },
  { title: 'Revisar', body: 'O que você já dominou volta no momento certo, antes que você esqueça, e não tudo de uma vez.' },
]

export function StepsSection() {
  return (
    <section id="how-learning-works" data-reveal className="border-b border-mathua-division py-16">
      <div className="section-label">( 03 · Como funciona o aprendizado )</div>
      <div className="mt-4 grid gap-px border border-mathua-division bg-mathua-division sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <div key={step.title} className="bg-mathua-bg p-6">
            <span className="font-mono text-xs text-mathua-blue">{String(index + 1).padStart(2, '0')}</span>
            <h2 className="mt-3 font-serif text-lg text-mathua-primary">{step.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-mathua-secondary">{step.body}</p>
          </div>
        ))}
      </div>
      <Link href="/how-it-works" className="mt-4 inline-block font-mono text-[11px] text-mathua-muted hover:text-mathua-blue">
        Como o motor decide →
      </Link>
    </section>
  )
}

export function FiguresSection() {
  return (
    <section data-reveal className="border-b border-mathua-division py-16">
      <div className="section-label">( 04 · Matemática interativa )</div>
      <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-mathua-secondary">
        Algumas ideias são mais fáceis de ver do que de ler. Mude o ângulo, o valor ou a fração e veja o resultado na hora.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {FEATURED_FIGURES.map((figure) => (
          <article key={figure.type} className="flex flex-col border border-mathua-border bg-mathua-surface p-4">
            <h2 className="font-serif text-lg text-mathua-primary">{figure.title}</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-mathua-secondary">{figure.caption}</p>
            <div className="mt-3">
              <VisualFigure visual={figure} />
            </div>
          </article>
        ))}
      </div>
      <Link href="/announcements" className="mt-4 inline-block font-mono text-[11px] text-mathua-muted hover:text-mathua-blue">
        Mais sobre as figuras interativas →
      </Link>
    </section>
  )
}

const ADAPTIVE = [
  {
    title: 'Pré-requisitos são respeitados',
    body: 'Um conceito só é liberado quando as ideias anteriores são dominadas. O mapa é uma verificação real, não apenas uma sugestão.',
  },
  {
    title: 'Domínio é evidência',
    body: 'Apenas acertar não basta. Velocidade, variedade entre formatos de questão e o tempo desde a última tentativa também contam.',
  },
  {
    title: 'A revisão é agendada',
    body: 'Ideias dominadas voltam em intervalos espaçados definidos conforme a rapidez com que você respondeu a cada uma.',
  },
]

export function AdaptiveSection() {
  return (
    <section data-reveal className="border-b border-mathua-division py-16">
      <div className="section-label">( 05 · Aprendizado adaptativo )</div>
      <div className="mt-4 grid gap-px border border-mathua-division bg-mathua-division md:grid-cols-3">
        {ADAPTIVE.map((item) => (
          <div key={item.title} className="bg-mathua-bg p-6">
            <h2 className="font-serif text-lg text-mathua-primary">{item.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-mathua-secondary">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CoverageSection() {
  return (
    <section data-reveal className="border-b border-mathua-division py-16">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="section-label">( 06 · O que o Mathua abrange )</div>
        <Link href="/domains" className="font-mono text-[11px] text-mathua-muted hover:text-mathua-blue">
          Todos os {conceptCount.toLocaleString('pt-BR')} conceitos por tema →
        </Link>
      </div>
      <div className="mt-4 grid gap-px border border-mathua-division bg-mathua-division sm:grid-cols-2 lg:grid-cols-3">
        {domainOrder.map((domain) => (
          <Link
            key={domain}
            href="/domains"
            className="group flex items-baseline justify-between gap-3 bg-mathua-bg px-4 py-3 transition-colors hover:bg-mathua-surface"
          >
            <span className="text-sm text-mathua-secondary group-hover:text-mathua-primary">{domainLabels[domain]}</span>
            <span className="font-mono text-xs text-mathua-muted">{domainCounts[domain]}</span>
          </Link>
        ))}
      </div>
      <p className="mt-4 max-w-[62ch] text-[12px] leading-relaxed text-mathua-muted">
        Cada conceito tem uma aula e exercícios gerados na hora. Nada é um gabarito fixo.
      </p>
    </section>
  )
}

export function OpenSourceSection() {
  return (
    <section data-reveal className="border-b border-mathua-division py-16">
      <div className="section-label">( 07 · Código aberto )</div>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-mathua-secondary">
          O Mathua tem licença MIT. As aulas baseiam-se em OpenStax (CC BY-NC-SA 4.0), Algebrica (CC BY-NC 4.0) e
          ORCCA (CC BY 4.0), e o motor, os geradores e a interface ficam em um único repositório. Você pode ler, executar ou modificar.
        </p>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <a
            href="https://github.com/mathua-ptbr/mathua-brasil-basica"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center border border-mathua-border px-5 text-sm text-mathua-primary transition-colors hover:border-mathua-blue hover:text-mathua-blue"
          >
            Ver no GitHub
          </a>
          <Link href="/docs" className="font-mono text-[11px] text-mathua-muted hover:text-mathua-blue">
            Ler a documentação →
          </Link>
        </div>
      </div>
    </section>
  )
}

export function ClosingCta() {
  return (
    <section data-reveal className="border-b border-mathua-division py-16">
      <div className="border border-mathua-border bg-mathua-primary p-8 text-mathua-bg dark:bg-mathua-code dark:text-mathua-primary">
        <div className="section-label text-mathua-bg dark:text-mathua-muted">( 08 · Comece aqui )</div>
        <h2 className="mt-3 font-serif text-2xl sm:text-3xl">Comece pelo que você já sabe.</h2>
        <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed opacity-80">
          Um teste diagnóstico curto identifica até onde você já domina, e o plano começa a partir dali.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/learn"
            className="inline-flex min-h-[44px] items-center justify-center bg-mathua-blue px-6 text-sm font-medium text-white transition-colors hover:bg-mathua-blue-hover"
          >
            Começar grátis
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center justify-center border border-mathua-bg px-6 text-sm font-medium transition-colors dark:border-mathua-border dark:hover:border-mathua-primary"
          >
            Criar uma conta
          </Link>
        </div>
      </div>
    </section>
  )
}

const FAQS = [
  {
    q: 'Preciso criar uma conta?',
    a: 'Não. A prática como visitante funciona direto no navegador. Uma conta salva o progresso entre dispositivos e ativa os lembretes.',
  },
  {
    q: 'Por que a velocidade conta?',
    a: 'Dominar um conceito significa usá-lo sem precisar parar para reconstruí-lo do zero. A verificação mede uma sequência de acertos no ritmo-alvo, não apenas um palpite de sorte.',
  },
  {
    q: 'É gratuito?',
    a: 'Sim. O Mathua tem licença MIT e não tem paywall. Você também pode hospedá-lo por conta própria.',
  },
]

export function FaqSection() {
  return (
    <section data-reveal className="py-16">
      <div className="section-label">( 09 · Perguntas frequentes )</div>
      <div className="mt-4 max-w-[72ch]">
        {FAQS.map((item) => (
          <details key={item.q} className="group border-b border-mathua-division py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-serif text-[15px] text-mathua-primary">
              {item.q}
              <span aria-hidden="true" className="font-mono text-lg text-mathua-muted transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-[13px] leading-relaxed text-mathua-secondary">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
