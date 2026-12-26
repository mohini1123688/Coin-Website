import './page.css';
import './CoinPage.css';

/* Shared layout for every coin page. Each page only supplies its `content` array. */

// Some files show one coin, others show both sides next to each other. Mark the
// two-sided ones so the CSS can keep every coin the same size on screen.
function markShape(e) {
  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
  if (h && w / h >= 1.5) e.currentTarget.dataset.shape = 'both-sides';
}

// Landscape photos (temples, palaces) get more width than upright ones (statues).
function markLandscape(e) {
  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
  if (h && w / h >= 1.15) e.currentTarget.dataset.shape = 'landscape';
}

function Picture({ item, className, coin }) {
  return (
    <figure className={className}>
      <img
        className={coin ? `coin-img${item.tall ? ' coin-img--tall' : ''}` : undefined}
        src={item.img}
        alt={item.caption || ''}
        loading="lazy"
        onLoad={coin ? markShape : markLandscape}
      />
      {item.caption && <figcaption>{item.caption}</figcaption>}
    </figure>
  );
}

function CoinSet({ images, wide }) {
  return (
    <div className={`coin-set${wide ? ' coin-set--wide' : ''}`} data-count={images.length}>
      {images.map((im, i) => (
        <Picture item={im} coin={!wide} className="coin-set__item" key={i} />
      ))}
    </div>
  );
}

function CoinDetails({ block }) {
  return (
    <aside className="coin-details">
      <h3 className="coin-details__title">{block.title}</h3>
      {block.lines.map((line, i) => <p key={i}>{line}</p>)}
    </aside>
  );
}

// A blank line inside a text string starts a new paragraph.
function Paragraphs({ text }) {
  return text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>);
}

function renderContent(content) {
  const nodes = [];

  for (let i = 0; i < content.length; i++) {
    const key = i;
    const block = content[i];
    const isGallery = block.type === 'gallery';
    const isFigure = block.type === 'figure';

    // Coin image(s) followed by their details: images left, details right.
    if (
      (isFigure || (isGallery && block.variant !== 'wide')) &&
      content[i + 1]?.type === 'caption-block'
    ) {
      nodes.push(
        <section className="coin-row" key={key}>
          <CoinSet images={isGallery ? block.images : [block]} />
          <CoinDetails block={content[i + 1]} />
        </section>
      );
      if (block.text) {
        nodes.push(
          <section className="coin-text" key={`${key}-text`}><Paragraphs text={block.text} /></section>
        );
      }
      i += 1;
      continue;
    }

    // Pictures with no text beside them are centred; neighbours share a row.
    if (isFigure && !block.text && !block.wrap) {
      const group = [block];
      while (
        content[i + 1]?.type === 'figure' &&
        !content[i + 1].text &&
        !content[i + 1].wrap &&
        content[i + 2]?.type !== 'caption-block'
      ) {
        group.push(content[i + 1]);
        i += 1;
      }
      nodes.push(
        group.length > 1
          ? <CoinSet images={group} wide key={key} />
          : <Picture item={block} coin={block.coin} className="coin-picture" key={key} />
      );
      continue;
    }

    switch (block.type) {
      case 'heading':
        nodes.push(
          i === 0
            ? <h1 key={key}>{block.text}</h1>
            : <h2 className="section-heading" key={key}>{block.text}</h2>
        );
        break;

      case 'figure':
        if (block.layout === 'stacked') {
          nodes.push(
            <section className="coin-text" key={key}>
              <Paragraphs text={block.text} />
              <Picture item={block} className="coin-picture" />
            </section>
          );
        } else {
          // The picture floats beside its own text, and any text block that follows
          // carries on around it, so there is no empty space under a short paragraph.
          const following = content[i + 1]?.type === 'text' ? content[i + 1].paragraphs : null;
          if (following) i += 1;
          nodes.push(
            <section
              className={`coin-text coin-story${following ? '' : ' coin-story--single'}`}
              key={key}
            >
              <Picture
                item={block}
                coin={block.coin}
                className={[
                  'coin-story__picture',
                  `coin-story__picture--${block.side}`,
                  block.size && `coin-story__picture--${block.size}`,
                  block.coin && 'coin-story__picture--coin',
                ].filter(Boolean).join(' ')}
              />
              {block.text && <Paragraphs text={block.text} />}
              {following?.map((p, j) => <p key={`next-${j}`}>{p}</p>)}
            </section>
          );
        }
        break;

      case 'image':
        nodes.push(<Picture item={block} className="coin-picture" key={key} />);
        break;

      case 'gallery':
        nodes.push(<CoinSet images={block.images} wide={block.variant === 'wide'} key={key} />);
        break;

      case 'text':
        nodes.push(
          <section className="coin-text" key={key}>
            {block.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
          </section>
        );
        break;

      case 'list':
        nodes.push(
          <section className="coin-text" key={key}>
            <p>{block.intro}</p>
            <ul>{block.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
          </section>
        );
        break;

      case 'caption-block':
        nodes.push(<CoinDetails block={block} key={key} />);
        break;

      default:
        break;
    }
  }

  return nodes;
}

export default function CoinPage({ content }) {
  return <article className="page coin-page">{renderContent(content)}</article>;
}
