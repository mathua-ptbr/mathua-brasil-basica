import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import BottomTabs from '../../components/BottomTabs'
import ContactBox from '../../components/ContactBox'

export const metadata: Metadata = {
  title: 'Contato — Mathua Brasil',
  description:
    'Como relatar um problema em uma questão, um erro no site ou uma questão de conta.',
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

const linkStyle: React.CSSProperties = {
  color: 'var(--text-primary)',
  textDecoration: 'underline',
}

export default function ContactPage() {
  return (
    <>
      <Header />
      <div className="max-w-[680px] mx-auto px-4 sm:px-6 py-12 sm:py-20 pb-[calc(80px+env(safe-area-inset-bottom))] lg:pb-20 overflow-x-hidden min-w-0">
        <Link href="/" style={{ fontFamily: monoFont, fontSize: '13px', color: 'var(--text-muted)' }}>
          ← Voltar
        </Link>
        <div style={{ fontFamily: monoFont, fontSize: '12px', color: 'var(--text-muted)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
          CANAIS DE CONTATO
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
          Contato
        </h1>

        <p style={textStyle}>
          O Mathua Brasil é um fork comunitário independente em português. O canal certo depende
          do que aconteceu: um erro em uma questão, uma falha técnica no site ou um problema na
          sua conta.
        </p>

        <h2 style={h2Style}>Envie uma mensagem</h2>
        <p style={textStyle}>
          Se preferir escrever diretamente por aqui, use o campo abaixo. A mensagem vai para a
          mesma fila de moderação dos relatos de questões desta instância. Não há resposta
          automática.
        </p>
        <ContactBox />

        <h2 style={h2Style}>Repositório do fork</h2>
        <p style={textStyle}>
          O código e o acompanhamento da tradução em português ficam em{' '}
          <a href="https://github.com/mathua-ptbr/mathua-brasil-basica" target="_blank" rel="noreferrer" style={linkStyle}>
            github.com/mathua-ptbr/mathua-brasil-basica
          </a>
          .
        </p>

        <h2 style={h2Style}>Uma questão está errada</h2>
        <p style={textStyle}>
          Use o controle de relato na própria questão em Aprender, em um quiz, em uma revisão,
          no diagnóstico ou na referência de um conceito. Escolha <em>Reportar um problema</em> e
          descreva o que você esperava. O relato guarda o enunciado, a sua resposta, a resposta
          esperada pelo Mathua Brasil e como ela foi interpretada, permitindo reproduzir o erro
          com exatidão. No Histórico, abra o conceito e relate por lá, ou use o campo de mensagem
          acima informando o conceito e a questão.
        </p>
        <p style={textStyle}>
          Esse é o caminho indicado para resposta esperada incorreta, expressão que não pode ser
          digitada no campo, figura que não carrega ou erro em uma explicação ou tradução.
        </p>

        <h2 style={h2Style}>Problemas na sua conta</h2>
        <p style={textStyle}>
          Problemas de conta não devem ser publicados em um rastreador público de issues, pois
          qualquer pessoa consegue ler o que é postado lá. Use o campo de mensagem acima e
          informe em qual página o problema ocorreu e o que apareceu na tela.
        </p>
        <p style={textStyle}>
          Nunca envie sua senha para ninguém. Nada no Mathua Brasil vai pedir a sua senha.
        </p>

        <h2 style={h2Style}>Um bug no Mathua Brasil</h2>
        <p style={textStyle}>
          Se uma página não carrega, um layout quebra ou um botão não faz nada — e o problema
          pode ser discutido em público — abra uma issue em:{' '}
          <a
            href="https://github.com/mathua-ptbr/mathua-brasil-basica/issues"
            target="_blank"
            rel="noreferrer"
            style={linkStyle}
          >
            github.com/mathua-ptbr/mathua-brasil-basica/issues
          </a>
          . Inclua o endereço da página, o que você fez, o que esperava, o que aconteceu e seu
          navegador ou dispositivo, se souber.
        </p>

        <h2 style={h2Style}>O que não enviar</h2>
        <p style={textStyle}>
          Não coloque endereço de e-mail, senha nem qualquer dado privado em uma issue pública.
          O Mathua Brasil não pede essas informações nesse canal.
        </p>

        <h2 style={h2Style}>O que acontece depois</h2>
        <p style={textStyle}>
          Cada relato é lido pela equipe responsável por esta instância. Quando uma correção é
          publicada, os relatos ligados a ela são encerrados com o registro do que foi alterado.
        </p>
      </div>
      <Footer />
      <BottomTabs />
    </>
  )
}
