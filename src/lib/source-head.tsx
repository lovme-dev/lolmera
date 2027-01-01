import { Children, isValidElement, useEffect, useId, type ReactNode } from 'react';

// Retain the imported site's client-updated metadata; file routes also provide server-rendered head tags.
export function Helmet({ children, htmlAttributes }: { children?: ReactNode; htmlAttributes?: Record<string, string> }) {
  const id = useId();
  useEffect(() => {
    const inserted: HTMLElement[] = [];
    for (const [key, value] of Object.entries(htmlAttributes ?? {})) document.documentElement.setAttribute(key, value);
    function add(nodes: ReactNode) {
      Children.forEach(nodes, node => {
        if (!isValidElement<{ children?: ReactNode; [key: string]: unknown }>(node)) return;
        if (typeof node.type !== 'string') { add(node.props.children); return; }
        if (node.type === 'title') { document.title = String(node.props.children ?? 'Midasbuy'); return; }
        if (!['meta', 'link', 'script', 'style'].includes(node.type)) return;
        const element = document.createElement(node.type);
        element.dataset['sourceHead'] = id;
        for (const [key, value] of Object.entries(node.props)) {
          if (key === 'children' || key === 'dangerouslySetInnerHTML' || value == null) continue;
          element.setAttribute(key === 'charSet' ? 'charset' : key, String(value));
        }
        const inner = node.props['dangerouslySetInnerHTML'] as { __html?: string } | undefined;
        element.textContent = inner?.__html ?? (typeof node.props.children === 'string' ? node.props.children : '');
        document.head.appendChild(element);
        inserted.push(element);
      });
    }
    add(children);
    return () => inserted.forEach(el => el.remove());
  }, [children, id, htmlAttributes]);
  return null;
}