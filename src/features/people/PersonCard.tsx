import { Link } from "react-router";

import PersonAvatar from "./PersonAvatar";

type Props = {
  href: string;
  name: string;
  title?: string | null;
  avatarUrl?: string | null;
  query: string;
  headingLevel?: "h2" | "h3";
};

function highlight(text: string, rawQuery: string) {
  const query = rawQuery.trim();
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="ui-search-highlight">{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

export default function PersonCard({
  href,
  name,
  title,
  avatarUrl,
  query,
  headingLevel: Heading = "h2",
}: Props) {
  return (
    <Link to={href} className="ui-focus-ring ui-person-list-link">
      <article className="ui-card ui-card-interactive ui-person-list-card">
        <PersonAvatar name={name} url={avatarUrl} />
        <div className="ui-person-card-copy">
          <Heading className="ui-card-title">
            <span className="ui-clamp-two">{highlight(name, query)}</span>
          </Heading>
          {title ? <p className="ui-card-meta ui-clamp-two">{title}</p> : null}
        </div>
      </article>
    </Link>
  );
}
