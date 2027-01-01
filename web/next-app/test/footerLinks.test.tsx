import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Footer from '../components/Footer'

describe('the footer fork and attribution links', () => {
  it('links the pt-BR fork repository and keeps upstream credit minimal without support drift', () => {
    const { container } = render(<Footer />)

    const fork = screen.getByRole('link', { name: 'GitHub (pt-BR)' })
    expect(fork).toHaveAttribute('href', 'https://github.com/mathua-ptbr/mathua-brasil-basica')
    expect(fork).toHaveAttribute('target', '_blank')
    expect(fork).toHaveAttribute('rel', 'noreferrer')

    const upstream = screen.getByRole('link', { name: 'Mathua' })
    expect(upstream).toHaveAttribute('href', 'https://github.com/chuma-beep/mathua')
    expect(screen.getByText(/Ensino Fundamental, Ensino Médio e ENEM/)).toBeInTheDocument()

    expect(container.innerHTML).not.toContain('selar.com')
    expect(container.innerHTML).not.toContain('/note')
    expect(screen.queryByRole('link', { name: 'Apoiar autor original' })).toBeNull()
    expect(screen.queryByText('Projeto original')).toBeNull()
  })
})
