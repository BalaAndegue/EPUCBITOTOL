import { Fragment } from 'react';
import type { RichMark, RichNode } from '@/lib/rich-text';

/** Les guillemets et les signes doubles ne quittent jamais le mot voisin en fin de ligne. */
const tie = (text = '') => text.replace(/« /g, '«\u00a0').replace(/ (?=[»:;!?])/g, '\u00a0');

function mark(content: React.ReactNode, { type, ...rest }: RichMark): React.ReactNode {
  if (type === 'bold') return <strong>{content}</strong>;
  if (type === 'italic') return <em>{content}</em>;
  if (type === 'underline') return <u>{content}</u>;
  const { href } = (rest as { attrs: { href: string } }).attrs;
  return (
    <a href={href} rel="noopener noreferrer" target={href.startsWith('http') ? '_blank' : undefined}>
      {content}
    </a>
  );
}

function Node({ node }: { node: RichNode }): JSX.Element | null {
  const children = node.content?.map((child, index) => <Node key={index} node={child} />);

  switch (node.type) {
    case 'text':
      return <>{(node.marks ?? []).reduce<React.ReactNode>(mark, tie(node.text))}</>;
    case 'hardBreak':
      return <br />;
    case 'horizontalRule':
      return <hr />;
    case 'paragraph':
      return children ? <p>{children}</p> : null;
    case 'heading':
      return node.attrs?.level === 3 ? <h3>{children}</h3> : <h2>{children}</h2>;
    case 'bulletList':
      return <ul>{children}</ul>;
    case 'orderedList':
      return <ol>{children}</ol>;
    case 'listItem':
      return <li>{children}</li>;
    case 'blockquote':
      return <blockquote>{children}</blockquote>;
    case 'table':
      return (
        <div className="overflow-x-auto" tabIndex={0} role="group">
          <table>
            <tbody>{children}</tbody>
          </table>
        </div>
      );
    case 'tableRow':
      return <tr>{children}</tr>;
    case 'tableHeader':
      return <th>{children}</th>;
    case 'tableCell':
      return <td>{children}</td>;
    default:
      return <Fragment>{children}</Fragment>;
  }
}

/** Affiche un texte mis en forme dans l'administration. Aucun HTML n'est inséré tel quel. */
export default function RichText({ doc }: { doc: RichNode }) {
  return (
    <div className="rich-text">
      {doc.content?.map((node, index) => (
        <Node key={index} node={node} />
      ))}
    </div>
  );
}
