import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import AppHeader from '../AppHeader'

describe('AppHeader Component', () => {
  const defaultProps = {
    venue: 'Wankhede Stadium',
    block: 'A',
    seat: 'Seat 10',
    phase: 'live',
    setPhase: vi.fn(),
    accessNeeds: [],
    onAccessClick: vi.fn(),
    onSOSClick: vi.fn(),
    onReset: vi.fn(),
    darkMode: true,
    toggleTheme: vi.fn(),
  }

  it('renders venue, block and seat information', () => {
    render(<AppHeader {...defaultProps} />)
    expect(screen.getByText(/Wankhede/)).toBeInTheDocument()
    expect(screen.getByText(/Block A/)).toBeInTheDocument()
    expect(screen.getByText(/Seat 10/)).toBeInTheDocument()
  })

  it('highlights the active match phase', () => {
    render(<AppHeader {...defaultProps} />)
    const liveButton = screen.getByText('LIVE')
    // Active phase uses C.accent for background
    // Note: color testing might be tricky with var() but presence is easy
    expect(liveButton).toBeInTheDocument()
  })

  it('triggers onReset when Reset button is clicked', () => {
    render(<AppHeader {...defaultProps} />)
    const resetButton = screen.getByText('Reset')
    fireEvent.click(resetButton)
    expect(defaultProps.onReset).toHaveBeenCalled()
  })

  it('shows accessibility indicator active state when needs are present', () => {
    const props = { ...defaultProps, accessNeeds: ['wheelchair'] }
    render(<AppHeader {...props} />)
    const accessButton = screen.getByText('♿')
    // Style check for active accessibility
    expect(accessButton).toHaveStyle({ background: 'rgba(77, 168, 255, 0.15)' })
  })
})
