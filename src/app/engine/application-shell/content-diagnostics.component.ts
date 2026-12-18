import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ContentIssuesService } from '../../core/services/content-issues.service';
import { LocalizationService } from '../../core/services/localization.service';

@Component({
  selector: 'app-content-diagnostics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (diagnostics.issues().length) {
      <details class="diagnostics" [open]="fatal()">
        <summary [attr.lang]="localization.uiLanguage('diagnostics')">
          {{ localization.ui('diagnostics') }} ({{ diagnostics.issues().length }})
        </summary>
        <ul lang="en">
          @for (issue of diagnostics.issues(); track $index) {
            <li>
              <strong>{{ issue.severity }} [{{ issue.code }}]</strong><br />
              <code>{{ issue.source }} {{ issue.path }}</code
              ><br />{{ issue.message }}
              @if (issue.suggestion) {
                <p>{{ issue.suggestion }}</p>
              }
            </li>
          }
        </ul>
      </details>
    }
  `,
})
export class ContentDiagnosticsComponent {
  protected readonly diagnostics = inject(ContentIssuesService);
  protected readonly localization = inject(LocalizationService);
  protected readonly fatal = computed(() => this.diagnostics.issues().some((issue) => issue.severity === 'fatal'));
}
