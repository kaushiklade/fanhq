import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import BottomNav from '../BottomNav'

describe('BottomNav Component', () => {
  it('renders all 6 navigation tabs', () => {
    render(<BottomNav page="home" setPage={() => {}} />)
    
    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('SOS')).toBeInTheDocument()
    expect(screen.getByText('Transport')).toBeInTheDocument()
    expect(screen.getByText('Food')).toBeInTheDocument()
    expect(screen.getByText('Parking')).toBeInTheDocument()
    expect(screen.getByText('Assistant')).toBeInTheDocument()
  })

  it('calls setPage when a tab is clicked', () => {
    const setPage = vi.fn()
    render(<BottomNav page="home" setPage={setPage} />)
    
    const foodTab = screen.getByText('Food')
    fireEvent.click(foodTab)
    
    expect(setPage).toHaveBeenCalledWith('food')
  })

  it('highlights the active tab', () => {
    render(<BottomNav page="sos" setPage={() => {}} />)
    const sosLabel = screen.getByText('SOS')
    // SOS active color is --red
    expect(sosLabel).toHaveStyle({ color: 'var(--red)' })
  })
})
