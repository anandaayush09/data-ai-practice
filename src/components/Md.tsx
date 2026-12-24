// Small renderer for lesson text: paragraphs, lists, tables, code, bold.
import { Fragment } from 'react';

export const inline = (s: string) =>
  s.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
    p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code>
      : p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
        : <Fragment key={i}>{p}</Fragment>);

export function Md({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const lines = text.trim().split('\n');
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i]);
      i++;
      out.push(<pre key={i}><code>{body.join('\n')}</code></pre>);
    } else if (line.startsWith('### ')) {
      out.push(<h3 key={i}>{inline(line.slice(4))}</h3>);
      i++;
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      for (; i < lines.length && /^\d+\. /.test(lines[i]); i++) items.push(lines[i].replace(/^\d+\. /, ''));
      out.push(<ol key={i}>{items.map((x, k) => <li key={k}>{inline(x)}</li>)}</ol>);
    } else if (line.startsWith('- ')) {
      const items: string[] = [];
      for (; i < lines.length && lines[i].startsWith('- '); i++) items.push(lines[i].slice(2));
      out.push(<ul key={i}>{items.map((x, k) => <li key={k}>{inline(x)}</li>)}</ul>);
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) {
        if (!/^\|[\s:|-]+\|$/.test(lines[i])) rows.push(lines[i].split('|').slice(1, -1).map((x) => x.trim()));
      }
      out.push(
        <div className="scroll" key={i}><table>
          <thead><tr>{rows[0].map((x, k) => <th key={k}>{inline(x)}</th>)}</tr></thead>
          <tbody>{rows.slice(1).map((r, n) => <tr key={n}>{r.map((x, k) => <td key={k}>{inline(x)}</td>)}</tr>)}</tbody>
        </table></div>);
    } else if (!line.trim()) i++;
    else {
      const para: string[] = [];
      for (; i < lines.length && lines[i].trim() && !/^(```|- |\||### |\d+\. )/.test(lines[i]); i++) para.push(lines[i]);
      out.push(<p key={i}>{inline(para.join(' '))}</p>);
    }
  }
  return <div className="md">{out}</div>;
}
