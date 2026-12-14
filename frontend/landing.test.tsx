// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LandingPage from './src/pages/LandingPage';
import LoginPage from './src/pages/LoginPage';

vi.mock('./src/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, login: async () => {} }),
}));
afterEach(cleanup);

test('public links, section anchors and mobile menu', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    expect(document.querySelector(link.hash)).toBeTruthy();
  }
  expect(screen.getByText('Get Started').getAttribute('href')).toBe('/get-started');
  for (const link of screen.getAllByText('Start Inspection')) expect(link.getAttribute('href')).toBe('/image');
  const toggle = screen.getByLabelText('Toggle navigation');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  fireEvent.keyDown(toggle, { key: 'Escape' });
  expect(document.activeElement).toBe(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
});

test('inspection modes support arrow keys, wrapping, indicators and confidence adjustment', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  const tabs = screen.getAllByRole('tab');
  fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' });
  expect(document.activeElement).toBe(tabs[2]);
  expect(screen.getByText('Open Live Camera Inspection').getAttribute('href')).toBe('/live');
  fireEvent.change(screen.getByRole('slider'), { target: { value: '75' } });
  expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('75%');
  fireEvent.click(screen.getByLabelText('Next inspection mode'));
  expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  fireEvent.click(screen.getByLabelText('Show Video Inspection'));
  expect(screen.getByText('Open Video Inspection').getAttribute('href')).toBe('/video');
  fireEvent.click(screen.getByLabelText('Previous inspection mode'));
  expect(tabs[0].getAttribute('aria-selected')).toBe('true');
});

test.each(['/image', '/live', '/video', '/unknown'])('sign-in destination for %s', async pathname => {
  render(<MemoryRouter initialEntries={[{ pathname: '/login', state: { from: { pathname } } }]}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<p>Dashboard destination</p>} />
      <Route path={pathname} element={<p>Inspection destination</p>} />
    </Routes>
  </MemoryRouter>);
  fireEvent.change(document.getElementById('login-email')!, { target: { value: 'test@example.com' } });
  fireEvent.change(document.getElementById('login-pass')!, { target: { value: 'example' } });
  fireEvent.submit(document.querySelector('form')!);
  expect(await screen.findByText(pathname === '/unknown' ? 'Dashboard destination' : 'Inspection destination')).toBeTruthy();
});
