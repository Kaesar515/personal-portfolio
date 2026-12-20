// Render supported Markdown blocks as ordinary React text.
export default function ContentText({ source }) {
  return <div className="v2-content-text">
    {source.trim().split(/\r?\n\s*\r?\n/).filter(Boolean).map((block, index) => {
      const heading = block.match(/^(#{2,3})\s+([^\n]+)$/);
      if (heading) {
        const Heading = heading[1] === '###' ? 'h3' : 'h2';
        return <Heading key={index}>{heading[2]}</Heading>;
      }
      const lines = block.split(/\r?\n/);
      if (lines.every(line => /^[-*]\s+/.test(line))) {
        return <ul key={index}>{lines.map((line, item) => <li key={item}>{line.slice(2)}</li>)}</ul>;
      }
      return <p key={index}>{lines.join(' ')}</p>;
    })}
  </div>;
}
