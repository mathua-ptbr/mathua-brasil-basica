import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Contribuir e Documentação \u2014 Mathua',
  description: 'Como contribuir no projeto original em inglês, escopo estático da edição pt-BR e documentação técnica do Mathua.',
}

const monoFont = "var(--font-jetbrains-mono), 'JetBrains Mono', monospace"
const bodyFont = "var(--font-space-grotesk), 'Space Grotesk', serif"

// The list is data, not six copied blocks. Each entry's title and description match the
// generated docs module, so the index and the page it links to cannot disagree. Adding a doc is
// one line here and a route beside the others.
const DOCS = [
  { href: '/docs/architecture', title: 'Arquitetura', blurb: 'A arquitetura em cinco camadas (interface, API, motor principal, correção e armazenamento) e o diagnóstico adaptativo computadorizado.' },
  { href: '/docs/system-design', title: 'Design do sistema', blurb: 'Esquema de dados, agendador, SM-2, correção, superfície da API e as decisões por trás de cada parte.' },
  { href: '/docs/administration', title: 'Administração', blurb: 'Papéis, modelo de permissões, convites para a equipe, regra do último proprietário e registro de auditoria.' },
  { href: '/docs/math-input', title: 'Entrada matemática', blurb: 'Como uma resposta digitada vira veredito: MathLive, MathJSON, camada de texto simples e teclado móvel.' },
  { href: '/docs/efficacy', title: 'Eficácia', blurb: 'Como o Mathua mede a aprendizagem e os limites honestos dessas medições.' },
]

export default function DocsIndexPage() {
  const textStyle: React.CSSProperties = {
    fontFamily: bodyFont,
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.7,
  }

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1rem',
    padding: '0.75rem 0',
    borderBottom: '0.5px solid var(--border)',
    color: 'inherit',
    textDecoration: 'none',
  }

  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-12 sm:py-20 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-20 overflow-x-hidden min-w-0">
      <Link href="/" style={{ fontFamily: monoFont, fontSize: '13px', color: 'var(--text-muted)' }}>
        ← Voltar
      </Link>
      <h1 style={{
        fontFamily: "var(--font-space-grotesk), 'Space Grotesk', serif",
        fontWeight: 400,
        fontSize: '1.9rem',
        color: 'var(--text-primary)',
        marginBottom: '0.5rem',
        borderBottom: '0.5px solid var(--border)',
        paddingBottom: '0.5rem',
      }}>
        Contribuir e Documentação
      </h1>

      <p style={{ ...textStyle, marginBottom: '1rem' }}>
        O <strong>Mathua Brasil</strong> é uma edição estática em português (Ensino Fundamental,
        Ensino Médio e ENEM) e não recebe desenvolvimento contínuo de recursos aqui. Se você
        deseja contribuir com código, novas funcionalidades ou correções no motor, participe do
        projeto original{' '}
        <a href="https://github.com/chuma-beep/mathua" target="_blank" rel="noreferrer" className="link-underline" style={{ color: 'var(--accent-blue)' }}>
          chuma-beep/mathua
        </a>{' '}
        (o desenvolvimento lá ocorre em <strong>inglês</strong>, e melhorias feitas no projeto
        original não são incorporadas automaticamente aqui). Para erros de tradução ou problemas
        nesta instância, use a página de{' '}
        <Link href="/contact" className="link-underline" style={{ color: 'var(--accent-blue)' }}>Contato</Link>.
      </p>

      <p style={{ ...textStyle, marginBottom: '2.5rem' }}>
        Abaixo está a documentação técnica de engenharia derivada do repositório original
        (mantida em inglês).
      </p>

      <div style={{ marginBottom: '3rem' }}>
        {DOCS.map((doc, i) => (
          <Link key={doc.href} href={doc.href} className="link-underline" style={rowStyle}>
            <span style={{ fontFamily: monoFont, fontSize: '13px', color: 'var(--accent-blue)', minWidth: '1.5rem', paddingTop: '1px' }}>
              {i + 1}.
            </span>
            <div>
              <div style={{ fontFamily: "var(--font-space-grotesk), 'Space Grotesk', serif", fontWeight: 400, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '2px' }}>
                {doc.title}
              </div>
              <p style={{ ...textStyle, margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {doc.blurb}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '3rem' }}>
        <h2 style={{
          fontFamily: "var(--font-space-grotesk), 'Space Grotesk', serif",
          fontWeight: 400,
          fontSize: '1.3rem',
          color: 'var(--text-primary)',
          marginBottom: '1rem',
        }}>
          Início rápido <span style={{ fontFamily: monoFont, fontSize: '12px', color: 'var(--text-muted)' }}>(executar localmente)</span>
        </h2>

        <pre style={{
          fontFamily: monoFont,
          fontSize: '13px',
          color: 'var(--text-secondary)',
          whiteSpace: 'pre',
          overflowX: 'auto',
          lineHeight: 1.6,
          margin: 0,
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
        }}>
{`git clone https://github.com/mathua-ptbr/mathua-brasil-basica.git mathua
cd mathua
go build -o bin/mathua ./cmd/mathua

# Execute o servidor web (SQLite por padrão)
./bin/mathua --serve --port 8080`}
        </pre>

        <p style={{
          fontFamily: bodyFont,
          fontStyle: 'italic',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          marginTop: '1rem',
          lineHeight: 1.7,
        }}>
          Requisitos: Go 1.26+ · Novo no Mathua? Comece por <Link href="/how-it-works" className="link-underline" style={{ color: 'var(--accent-blue)' }}>Como funciona</Link>. Veja as licenças em <Link href="/licenses" className="link-underline" style={{ color: 'var(--accent-blue)' }}>Licenças</Link>.
        </p>
      </div>
    </div>
  )
}
