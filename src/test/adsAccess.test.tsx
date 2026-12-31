import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AdminAds from '@/pages/admin/AdminAds';
const access = vi.hoisted(() => ({ signedIn: true, owner: false, id: 'ordinary-user' }));
vi.mock('@/hooks/useAdsOwner', () => ({ useAdsOwner: () => ({ isPending: false, data: access }) }));
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
describe('private dashboard page', () => {
  for (const id of ['ordinary-user', 'another-admin']) it(`rejects ${id} without fetching reports`, () => {
    access.id=id;
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><AdminAds /></MemoryRouter></QueryClientProvider>);
    expect(screen.getByRole('heading', { name: 'Access Denied' })).toBeVisible();
    expect(invoke).not.toHaveBeenCalled();
  });
});
