import { Injectable, signal } from '@angular/core';

import type { ContentIssue } from '../models/application.model';

@Injectable({ providedIn: 'root' })
export class ContentIssuesService {
  private readonly entries = signal<readonly ContentIssue[]>([]);
  private readonly keys = new Set<string>();
  readonly issues = this.entries.asReadonly();

  report(issue: ContentIssue): void {
    const key = JSON.stringify(issue);
    if (this.keys.has(key)) return;
    this.keys.add(key);
    this.entries.update((entries) => [...entries, issue]);
    console[issue.severity === 'warning' ? 'warn' : 'error'](
      `${issue.severity.toUpperCase()} [${issue.code}] ${issue.source} ${issue.path}: ${issue.message}`,
    );
  }
}
