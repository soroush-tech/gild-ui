/** The text of every rule the web's engine wrote in the document, at-rules with what they hold. */
export const sheetText = (): string =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** What the web's engine has written in the document: its rules, at any depth, and the style elements that hold them. */
export const written = () => {
  const count = (rules: CSSRuleList): number =>
    [...rules].reduce(
      (total, rule) =>
        total +
        (rule instanceof CSSStyleRule || !('cssRules' in rule)
          ? 1
          : count((rule as CSSGroupingRule).cssRules)),
      0
    )
  return {
    rules: [...document.styleSheets].reduce((total, sheet) => total + count(sheet.cssRules), 0),
    elements: document.querySelectorAll('style').length,
  }
}
