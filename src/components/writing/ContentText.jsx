function inline(text) {
  return text.split(/(\[[^\]]+\]\(https:\/\/[^\s)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);
    return link ? <a key={i} href={link[2]}>{link[1]}</a> : part;
  });
}

// Render supported Markdown blocks as ordinary React text.
export default function ContentText({ source, photo }) {
  return <div className="v2-content-text">
    {source.trim().split(/\r?\n\s*\r?\n/).filter(Boolean).map((block, index) => {
      const figure = block.match(/^\[photo (\d+)\]$/);
      if (photo && figure) return photo(Number(figure[1]) - 1);
      if (photo && block.startsWith('> ')) {
        const [title, ...body] = block.split(/\r?\n/).map(line => line.slice(2));
        return <aside key={index} className="blog-warning"><strong>{title}</strong><p>{inline(body.join(' '))}</p></aside>;
      }
      const heading = block.match(/^(#{2,3})\s+([^\n]+)$/);
      if (heading) {
        const Heading = heading[1] === '###' ? 'h3' : 'h2';
        return <Heading key={index}>{heading[2]}</Heading>;
      }
      const lines = block.split(/\r?\n/);
      if (lines.every(line => /^[-*]\s+/.test(line))) {
        return <ul key={index}>{lines.map((line, item) => <li key={item}>{line.slice(2)}</li>)}</ul>;
      }
      return <p key={index}>{photo ? inline(lines.join(' ')) : lines.join(' ')}</p>;
    })}
  </div>;
}
