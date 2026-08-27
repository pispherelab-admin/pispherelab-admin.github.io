/** Site footer. Placeholder links are marked, never dressed up as live. */

import { html, raw } from '../lib/dom.js';
import { brand, nav } from '../config/brand.js';
import { logo } from './logo.js';

export function mountFooter(root) {
  root.innerHTML = html`
    <footer class="footer">
      <div class="shell">
        <div class="footer__grid">
          <div class="stack">
            ${raw(logo({ size: '1.25rem', withMark: true, href: '/' }))}
            <p class="meta" style="max-width:30ch">
              ${brand.descriptor} ${brand.origin}
            </p>
          </div>

          ${nav.footer.map(
            (col) => html`
              <div>
                <p class="footer__col-title">${col.title}</p>
                <div class="footer__links">
                  ${col.links.map(
                    (link) => html`
                      <a class="link link--quiet" href="${link.href}"
                        ${link.placeholder ? raw('aria-disabled="true" title="Link coming soon"') : ''}
                      >${link.label}</a>
                    `,
                  )}
                </div>
              </div>
            `,
          )}
        </div>

        <div class="footer__bottom">
          <span>© ${brand.established} ${brand.name}</span>
          <span>${brand.tagline}</span>
        </div>
      </div>
    </footer>
  `;
}
