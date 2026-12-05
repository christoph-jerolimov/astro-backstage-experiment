// `?inline` gives us the stylesheet as a string. A regular import would add it to the CSS
// bundle of the whole site, and with that restyle the blog itself.
import styles from '@backstage/ui/css/styles.css?inline';

/** Marks the root element of an embedded Backstage app. */
export const EMBEDDED_APP_ATTRIBUTE = 'data-backstage-app';

const STYLE_ELEMENT_ID = 'backstage-ui-styles';

/**
 * Backstage UI expects to own the page and styles `html` and `body` (font, text color,
 * background). Point these rules to the root element of the embedded apps instead, so that
 * they don't leak into the page around the apps.
 */
function scopeDocumentRules(rules: CSSRuleList) {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule && ['html', 'body'].includes(rule.selectorText)) {
      rule.selectorText = `[${EMBEDDED_APP_ATTRIBUTE}]`;
    }
    if ('cssRules' in rule) {
      scopeDocumentRules(rule.cssRules as CSSRuleList);
    }
  }
}

/** Adds the global Backstage UI styles (design tokens, utility classes) to the page, once. */
export function installBackstageUiStyles() {
  if (document.getElementById(STYLE_ELEMENT_ID)) {
    return;
  }
  const element = document.createElement('style');
  element.id = STYLE_ELEMENT_ID;
  element.textContent = styles;
  document.head.append(element);
  if (element.sheet) {
    scopeDocumentRules(element.sheet.cssRules);
  }
}
