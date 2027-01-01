import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ContactPage from '../app/contact/page'

vi.mock('next/navigation', () => ({
  usePathname: () => '/contact',
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))
vi.mock('../components/Header', () => ({ default: () => null }))
vi.mock('../components/Footer', () => ({ default: () => null }))
vi.mock('../components/BottomTabs', () => ({ default: () => null }))

describe('the contact page', () => {
  it('sends a wrong question to the report control, not to a mailbox', () => {
    render(<ContactPage />)
    expect(screen.getByRole('heading', { name: 'Uma questão está errada' })).toBeInTheDocument()
    expect(screen.getByText(/Reportar um problema/)).toBeInTheDocument()
    expect(screen.getByText(/em Aprender, em um quiz, em uma revisão/)).toBeInTheDocument()
    expect(screen.getByText(/No Histórico, abra o conceito/)).toBeInTheDocument()
  })

  it('offers the box on the page itself, not only an external channel', () => {
    render(<ContactPage />)
    expect(screen.getByRole('heading', { name: 'Envie uma mensagem' })).toBeInTheDocument()
    expect(screen.getByLabelText('Sua mensagem')).toBeInTheDocument()
  })

  it('points to the pt-BR fork repository and issues only (no upstream support links)', () => {
    const { container } = render(<ContactPage />)

    const repo = screen.getByRole('link', { name: 'github.com/mathua-ptbr/mathua-brasil-basica' })
    expect(repo).toHaveAttribute('href', 'https://github.com/mathua-ptbr/mathua-brasil-basica')
    expect(repo).toHaveAttribute('target', '_blank')
    expect(repo).toHaveAttribute('rel', 'noreferrer')

    const issues = screen.getByRole('link', { name: /github\.com\/mathua-ptbr\/mathua-brasil-basica\/issues/ })
    expect(issues).toHaveAttribute('href', 'https://github.com/mathua-ptbr/mathua-brasil-basica/issues')

    expect(container.innerHTML).not.toContain('chuma-beep')
    expect(container.innerHTML).not.toContain('wisdomsglow')
    expect(container.innerHTML).not.toContain('selar.com')
    expect(container.innerHTML).not.toContain('discord.gg')
  })

  it('never asks for a password and publishes no address to harvest', () => {
    const { container } = render(<ContactPage />)

    expect(container.querySelector('a[href^="mailto:"]')).toBeNull()
    expect(container.textContent).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/)
    expect(container.textContent).toMatch(/Nunca envie sua senha/)
  })
})
