type Inline = string | { text: string; href?: string; bold?: boolean };
export const link = (text: string, href: string): Inline => ({ text, href });
export const strong = (text: string): Inline => ({ text, bold: true });

function block(style: 'h2' | 'normal', parts: Inline[]) {
  const markDefs: { _type: 'link'; _key: string; href: string }[] = [];
  const children = parts.map((part, index) => {
    const value = typeof part === 'string' ? { text: part } : part;
    const marks = value.bold ? ['strong'] : [];
    if (value.href) {
      const key = 'link-' + index;
      markDefs.push({ _type: 'link', _key: key, href: value.href });
      marks.push(key);
    }
    return { _type: 'span', _key: 'span-' + index, text: value.text, marks };
  });
  return { _type: 'block', style, markDefs, children };
}

export const paragraph = (...parts: Inline[]) => block('normal', parts);
export const heading = (text: string) => block('h2', [text]);
