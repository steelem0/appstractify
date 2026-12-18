import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { EXTERNAL_DESTINATION_OPENER } from '../platform/external-destination';

import { ActionHandlerService } from './action-handler.service';
import { ContentIssuesService } from './content-issues.service';
import { LocalizationService } from './localization.service';
import { NavigationService } from './navigation.service';

describe('unified actions', () => {
  const open = vi.fn();
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([]), { provide: EXTERNAL_DESTINATION_OPENER, useValue: { open } }],
    });
    open.mockReset();
    vi.spyOn(TestBed.inject(NavigationService), 'resolve').mockImplementation((target) =>
      target === '/home' ? target : undefined,
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('resolves and executes internal actions', async () => {
    const navigate = vi.spyOn(TestBed.inject(NavigationService), 'navigate').mockResolvedValue(true);
    const actions = TestBed.inject(ActionHandlerService);
    expect(actions.resolve({ type: 'navigate', target: '/home' })).toEqual({ href: '/home', external: false });
    await actions.execute({ type: 'navigate', target: '/home' });
    expect(navigate).toHaveBeenCalledWith('/home');
  });

  it('opens only validated external destinations through its platform interface', async () => {
    const actions = TestBed.inject(ActionHandlerService);
    await actions.execute({ type: 'external', target: 'https://example.org' });
    expect(open).toHaveBeenCalledWith('https://example.org/');
    expect(actions.resolve({ type: 'external', target: 'javascript:alert(1)' })).toHaveProperty('error');
    expect(actions.resolve({ type: 'navigate', target: '/missing' })).toHaveProperty('error');
  });

  it('reports invalid actions without throwing uncontrolled errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const actions = TestBed.inject(ActionHandlerService);
    await actions.execute({ type: 'unknown', target: 'bad' });
    expect(TestBed.inject(ContentIssuesService).issues()[0].code).toBe('ACTION-001');
    expect(open).not.toHaveBeenCalled();
  });

  it('supports extensions and prevents accidental duplicate handlers', () => {
    const actions = TestBed.inject(ActionHandlerService);
    const handler = { resolve: () => ({ href: '/custom', external: false }), execute: () => undefined };
    actions.register('custom', handler);
    expect(actions.resolve({ type: 'custom', target: 'example' })).toEqual({ href: '/custom', external: false });
    expect(() => actions.register('custom', handler)).toThrow('already registered');
  });

  it('keeps rejected URL credentials and platform error details out of diagnostics', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const actions = TestBed.inject(ActionHandlerService);
    await actions.execute({ type: 'external', target: 'https://user:secret@example.org' });
    open.mockImplementationOnce(() => {
      throw new Error('A platform error containing secret details');
    });
    await actions.execute({ type: 'external', target: 'https://example.org' });
    expect(JSON.stringify(TestBed.inject(ContentIssuesService).issues())).not.toContain('secret');
  });

  it('resolves external translations at execution time and rejects unsafe inactive variants', async () => {
    const actions = TestBed.inject(ActionHandlerService);
    const localization = TestBed.inject(LocalizationService);
    localization.configure(['en', 'fr'], 'en');
    const action = { type: 'external', target: { en: 'https://example.org/en', fr: 'https://example.org/fr' } };
    await actions.execute(action);
    expect(open).toHaveBeenLastCalledWith('https://example.org/en');
    localization.setLanguage('fr');
    await actions.execute(action);
    expect(open).toHaveBeenLastCalledWith('https://example.org/fr');
    expect(
      actions.resolve({ type: 'external', target: { en: 'https://example.org', fr: 'javascript:alert(1)' } }),
    ).toHaveProperty('error');
    expect(actions.resolve({ type: 'navigate', target: { en: '/home' } })).toHaveProperty('error');
  });
});
