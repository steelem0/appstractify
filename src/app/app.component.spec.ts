import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';

it('provides a main landmark, skip link and a controlled loading state', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
  const fixture = TestBed.createComponent(AppComponent);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  expect(element.querySelector('main')?.id).toBe('main-content');
  expect(element.querySelector('.skip-link')?.getAttribute('href')).toBe('#main-content');
  expect(element.querySelector('[role="status"]')?.textContent).toContain('Loading');
});
