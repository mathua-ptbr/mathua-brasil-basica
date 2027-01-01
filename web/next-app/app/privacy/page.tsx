import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import BottomTabs from '../../components/BottomTabs'

export const metadata: Metadata = {
  title: 'Aviso de privacidade — Mathua Brasil',
  description:
    'O que o assistente envia para um provedor de IA, o que o Mathua Brasil guarda e o que nunca é enviado.',
}

const monoFont = "var(--font-jetbrains-mono), 'JetBrains Mono', monospace"
const bodyFont = "var(--font-space-grotesk), 'Space Grotesk', serif"

const textStyle: React.CSSProperties = {
  fontFamily: bodyFont,
  fontSize: '0.95rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.85,
  marginBottom: '1rem',
}

const h2Style: React.CSSProperties = {
  fontFamily: bodyFont,
  fontWeight: 400,
  fontSize: '1.3rem',
  color: 'var(--text-primary)',
  marginTop: '2.5rem',
  marginBottom: '1rem',
  borderBottom: '0.5px solid var(--border)',
  paddingBottom: '0.5rem',
}

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-12 sm:py-20 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-20 overflow-x-hidden min-w-0">
        <Link href="/" style={{ fontFamily: monoFont, fontSize: '13px', color: 'var(--text-muted)' }}>
          ← Voltar
        </Link>
        <div style={{ fontFamily: monoFont, fontSize: '12px', color: 'var(--text-muted)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
          O QUE SAI DO SERVIDOR
        </div>
        <h1
          style={{
            fontFamily: "var(--font-space-grotesk), 'Space Grotesk', serif",
            fontWeight: 400,
            fontSize: '1.9rem',
            color: 'var(--text-primary)',
            marginBottom: '2rem',
          }}
        >
          Aviso de privacidade
        </h1>

        <p style={textStyle}>
          Um único recurso envia o que você digita para outra empresa, quando ativado pelo
          administrador da instância: o assistente. Esta página explica o que é enviado, quem
          recebe e o que o Mathua Brasil mantém armazenado. Todo o restante roda no próprio
          servidor da instância.
        </p>

        <h2 style={h2Style}>O assistente</h2>
        <p style={textStyle}>
          Quando o assistente está ativado, sua mensagem é enviada com até oito turnos anteriores
          da mesma conversa, para que perguntas de acompanhamento possam ser respondidas. Nada
          além disso é enviado: nem seu nome, nem seu e-mail, nem seu identificador de estudante,
          nem suas respostas, nem seu progresso e nem a resposta esperada de um exercício.
        </p>

        <h2 style={h2Style}>Quem recebe</h2>
        <p style={textStyle}>
          Na configuração padrão de produção, dois provedores respondem nesta ordem: Groq e,
          caso o Groq não consiga responder, Cloudflare Workers AI. Ambos são exigidos em modo
          de retenção zero, ou seja, processam a requisição sem armazená-la.
        </p>

        <h2 style={h2Style}>O que o Mathua Brasil guarda</h2>
        <p style={textStyle}>
          As mensagens enviadas ao assistente não são gravadas no banco de dados. O servidor
          mantém apenas uma contagem diária de requisições — vinculada à sua conta quando você
          está conectado e ao seu endereço IP quando não está — para aplicar o limite diário.
          Esse contador guarda apenas um número e uma data, não o texto. Se uma requisição
          falhar, o servidor registra o erro para correção, sem registrar sua mensagem.
        </p>

        <h2 style={h2Style}>Contas</h2>
        <p style={textStyle}>
          Se você criar uma conta, o servidor armazena o e-mail usado no cadastro e o histórico
          de prática vinculado à conta. O nome de exibição é livre e pode ficar em branco. As
          senhas são armazenadas como hashes bcrypt, nunca em texto puro.
        </p>

        <h2 style={h2Style} id="account-deletion">Exclusão da conta</h2>
        <p style={textStyle}>
          Em Configurações há a opção de excluir a conta. Ela pede que você digite
          &ldquo;delete my account&rdquo; e, para contas com senha, a senha atual. Em seguida,
          remove a conta e tudo o que pertence a ela: progresso, tentativas, sessões, histórico
          de quizzes, acessos vinculados, configurações, planos e avatares. Nada é mantido. O
          progresso como visitante fica apenas no navegador e é apagado ao limpar os dados do
          site.
        </p>
        <p style={textStyle}>
          Se não conseguir entrar na conta, use o campo de mensagem na página de Contato para
          solicitar a remoção.
        </p>

        <h2 style={h2Style}>Caixa de contato</h2>
        <p style={textStyle}>
          O formulário da página de Contato grava sua mensagem na mesma tabela dos relatos de
          questões. O texto escrito é armazenado junto com o identificador da sua conta (se
          estiver conectado) ou o identificador de visitante do navegador. A mensagem é lida na
          fila de moderação e mantida como registro do que foi corrigido. Não coloque senhas nem
          dados pessoais de terceiros nesse campo.
        </p>

        <h2 style={h2Style}>Idade</h2>
        <p style={textStyle}>
          O assistente é destinado a pessoas com 13 anos ou mais. Se você for mais jovem, não o
          utilize. Todo o restante do Mathua Brasil funciona normalmente sem ele.
        </p>

        <h2 style={h2Style}>Alterações e dúvidas</h2>
        <p style={textStyle}>
          Se o conjunto de dados enviado pelo assistente mudar, o aviso no painel pedirá sua
          confirmação novamente em vez de presumir que o aceite anterior continua válido. Dúvidas
          sobre este aviso podem ser enviadas no rastreador de issues do fork:{' '}
          <a
            href="https://github.com/mathua-ptbr/mathua-brasil-basica/issues"
            style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}
          >
            github.com/mathua-ptbr/mathua-brasil-basica
          </a>
          .
        </p>
      </div>
      <Footer />
      <BottomTabs />
    </>
  )
}
