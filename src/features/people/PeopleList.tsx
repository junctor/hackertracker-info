import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router";

import PageHeader from "@/components/ui/PageHeader";
import { ConferenceManifest } from "@/lib/conferences";
import { getDirectorySectionInitial } from "@/lib/directoryText";
import { useVisibleCount } from "@/lib/hooks/useVisibleCount";
import { personPath } from "@/lib/routes";
import { PeopleCardsView } from "@/lib/types/ht-types";

import PersonCard from "./PersonCard";
import { getDisplayName, getDisplayTitle, getPersonAvatarUrl } from "./personDisplay";

type Props = {
  people: PeopleCardsView;
  conference: ConferenceManifest;
};

const PEOPLE_SEARCH_DEBOUNCE_MS = 300;

function groupPeopleByInitial(people: PeopleCardsView) {
  const groups: Array<{ initial: string; people: PeopleCardsView }> = [];

  for (const person of people) {
    const initial = getDirectorySectionInitial(getDisplayName(person.name));
    const lastGroup = groups.at(-1);

    if (lastGroup?.initial === initial) {
      lastGroup.people.push(person);
    } else {
      groups.push({ initial, people: [person] });
    }
  }

  return groups;
}

export default function PeopleList({ people, conference }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const resultsStartRef = useRef<HTMLDivElement | null>(null);
  const previousQueryRef = useRef(query);
  const trimmedQuery = query.trim();
  const submitSearch = useCallback(
    (nextQuery: string) => {
      const value = nextQuery.trim();
      if (query === value) return;

      setSearchParams(
        (currentParams) => {
          const nextParams = new URLSearchParams(currentParams);
          const currentValue = currentParams.get("q") ?? "";

          if (currentValue === value) return currentParams;

          if (value) {
            nextParams.set("q", value);
          } else {
            nextParams.delete("q");
          }

          return nextParams;
        },
        { replace: true },
      );
    },
    [query, setSearchParams],
  );

  const searchablePeople = useMemo(
    () =>
      people.map((person) => ({
        person,
        searchableName: getDisplayName(person.name).toLowerCase(),
        searchableTitle: getDisplayTitle(person.title)?.toLowerCase() ?? "",
      })),
    [people],
  );

  const filtered = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return people;

    return searchablePeople
      .filter(
        ({ searchableName, searchableTitle }) =>
          searchableName.includes(q) || searchableTitle.includes(q),
      )
      .map(({ person }) => person);
  }, [people, searchablePeople, trimmedQuery]);
  const hasSearch = trimmedQuery.length > 0;
  const resultCountLabel = `${filtered.length} ${filtered.length === 1 ? "person" : "people"}`;
  const [visibleCount, showMore, loadMoreRef] = useVisibleCount(60, trimmedQuery, true);
  const groupedPeople = useMemo(
    () => groupPeopleByInitial(filtered.slice(0, visibleCount)),
    [filtered, visibleCount],
  );

  useEffect(() => {
    if (previousQueryRef.current === query) return;

    previousQueryRef.current = query;

    if (window.scrollY > (resultsStartRef.current?.offsetTop ?? 0)) {
      resultsStartRef.current?.scrollIntoView({ block: "start", inline: "nearest" });
    }
  }, [previousQueryRef, query, resultsStartRef]);

  return (
    <section className="ui-container ui-section">
      <PageHeader
        title="People"
        description="Find speakers, contributors, and other people by name or title."
        resultLabel={hasSearch ? `${resultCountLabel} found` : undefined}
        search={{
          label: "Search people",
          placeholder: "Search people...",
          value: query,
          debounceMs: PEOPLE_SEARCH_DEBOUNCE_MS,
          onDebouncedSubmit: submitSearch,
          onSubmit: submitSearch,
        }}
      />

      <div ref={resultsStartRef} />

      {filtered.length === 0 ? (
        <div role="status" className="ui-empty-state ui-page-empty-offset">
          <p>
            {trimmedQuery ? `No people found for "${trimmedQuery}".` : "No people are listed yet."}
          </p>
          {trimmedQuery ? (
            <button
              type="button"
              onClick={() => submitSearch("")}
              className="ui-btn-base ui-btn-secondary ui-focus-ring ui-empty-state-action"
            >
              Clear search
            </button>
          ) : null}
        </div>
      ) : (
        <div className="ui-people-directory">
          {groupedPeople.map((group, groupIndex) => {
            const headingId = `people-initial-${groupIndex}`;

            return (
              <section
                key={`${group.initial}-${groupIndex}`}
                aria-labelledby={headingId}
                className="ui-people-group"
              >
                <h2 id={headingId} className="ui-people-group-heading">
                  {group.initial}
                </h2>

                <ul className="ui-people-grid ui-people-group-list">
                  {group.people.map((person) => (
                    <li key={person.id} className="ui-grid-card-item">
                      <PersonCard
                        href={personPath(conference, person.id)}
                        name={getDisplayName(person.name)}
                        title={getDisplayTitle(person.title)}
                        avatarUrl={getPersonAvatarUrl(person)}
                        query={query}
                        headingLevel="h3"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {visibleCount < filtered.length && (
            <button
              ref={loadMoreRef}
              type="button"
              onClick={showMore}
              className="ui-btn-base ui-btn-secondary ui-focus-ring"
            >
              Show more people
            </button>
          )}
        </div>
      )}
    </section>
  );
}
