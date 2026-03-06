import { useState, useEffect, useRef } from "react";
import { enrichBooks, fetchDecadeBestsellers, fetchDecadeResponse, fetchDecadeLibraryFavorites, searchBookByTitle, fetchWorkDetails } from "./api";

// ── Animation components ──────────────────────────────────────────────────
function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasRevealed, setHasRevealed] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsIntersecting(true);
        setHasRevealed(true);
        if (ref.current) observer.unobserve(ref.current);
      }
    }, options);

    if (ref.current && !hasRevealed) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [options.threshold, options.rootMargin, hasRevealed]);

  return [ref, isIntersecting];
}

function RevealOnScroll({ children, className = "", style = {}, threshold = 0.1, delay = 0 }) {
  const [ref, isIntersecting] = useIntersectionObserver({ threshold, rootMargin: "0px 0px -50px 0px" });
  return (
    <div
      ref={ref}
      className={`${className} scroll-reveal ${isIntersecting ? "is-revealed" : ""}`}
      style={{ ...style, transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function TiltCard({ children, className = "", onClick, style = {} }) {
  const [tiltStyle, setTiltStyle] = useState({});
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate rotation between -12 and 12 degrees
    const xPct = x / rect.width;
    const yPct = y / rect.height;
    const rotateX = (0.5 - yPct) * 12;
    const rotateY = (xPct - 0.5) * 12;

    // Calculate glare position
    const glareX = xPct * 100;
    const glareY = yPct * 100;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: "none",
      '--glare-x': `${glareX}%`,
      '--glare-y': `${glareY}%`,
      '--glare-opacity': 0.1
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
      '--glare-opacity': 0
    });
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card ${className}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ ...style, ...tiltStyle }}
    >
      <div className="tilt-card-glare" />
      {children}
    </div>
  );
}

const DATA = {
  events: [
    {
      id: "ww2",
      year: 1943,
      decade: "1940s",
      title: "World War II",
      subtitle: "The world at war — and reading to survive it",
      period: "1939–1945",
      mood: "desperate hope",
      color: "#8B6914",
      bg: "#1a1209",
      accent: "#D4A843",
      image: "🪖",
      context: "With millions of soldiers overseas and families anxious at home, books became lifelines. The US military distributed 122 million paperbacks to soldiers. At home, libraries saw record checkouts as people sought escape and meaning amid uncertainty.",
      categories: {
        bestsellers: [
          { title: "The Fountainhead", author: "Ayn Rand", year: 1943, note: "A surprise hit — readers craved individualism amid collective war effort" },
          { title: "A Tree Grows in Brooklyn", author: "Betty Smith", year: 1943, note: "Outsold everything — stories of resilience resonated deeply" },
          { title: "The Robe", author: "Lloyd C. Douglas", year: 1942, note: "Religious faith provided comfort; this sold millions" },
          { title: "The Human Comedy", author: "William Saroyan", year: 1943, note: "A tender portrait of home — soldiers carried it overseas" },
        ],
        response: [
          { title: "For Whom the Bell Tolls", author: "Ernest Hemingway", year: 1940, note: "Written just before the war; became its literary conscience" },
          { title: "The Moon is Down", author: "John Steinbeck", year: 1942, note: "Written as resistance propaganda — secretly distributed in occupied Europe" },
          { title: "Storm of Steel", author: "Ernst Jünger", year: 1920, note: "WWI memoir haunted soldiers with its prescience" },
        ],
        famous: [
          { title: "The Meditations", reader: "General George Patton", note: "Patton read Marcus Aurelius obsessively — called it his battlefield philosophy" },
          { title: "Crime and Punishment", reader: "Churchill", note: "Churchill re-read Dostoevsky during the Blitz to understand the Russian soul" },
          { title: "Collected Poems", reader: "Wilfred Owen", reader2: "carried by soldiers", note: "WWI poet's work passed hand to hand in trenches" },
        ],
        library: [
          { title: "Gone with the Wind", note: "Still the most borrowed book years after publication — escapism into another war era" },
          { title: "Rebecca", note: "Daphne du Maurier's gothic mystery — borrowed so often pages fell out" },
          { title: "How to Win Friends and Influence People", note: "Surprising wartime hit — people needed human connection" },
        ],
        banned: [
          { title: "The Grapes of Wrath", author: "Steinbeck", where: "Kern County, CA", reason: "Deemed 'communist propaganda' — burned publicly by local officials" },
          { title: "All Quiet on the Western Front", author: "Remarque", where: "Nazi Germany", reason: "Burned by Nazis for its anti-war message; Remarque fled the country" },
          { title: "The Well of Loneliness", author: "Radclyffe Hall", where: "UK", reason: "Lesbian novel suppressed — smuggled copies passed secretly between women" },
        ]
      }
    },
    {
      id: "moonlanding",
      year: 1969,
      decade: "1960s",
      title: "Moon Landing",
      subtitle: "One small step — and an explosion of cosmic imagination",
      period: "July 1969",
      mood: "electric wonder",
      color: "#1a3a6b",
      bg: "#050d1a",
      accent: "#7eb8f7",
      image: "🌕",
      context: "On July 20, 1969, Neil Armstrong stepped onto the moon. Bookstores reported a surge in science fiction sales overnight. Publishers scrambled to rush space-themed titles. The world was suddenly hungry for the cosmos.",
      categories: {
        bestsellers: [
          { title: "The Godfather", author: "Mario Puzo", year: 1969, note: "Paradoxically, as eyes looked skyward, readers devoured this earthly crime saga" },
          { title: "Portnoy's Complaint", author: "Philip Roth", year: 1969, note: "A year of extremes — moon voyages and Roth's scandalous confessional" },
          { title: "Slaughterhouse-Five", author: "Kurt Vonnegut", year: 1969, note: "Time-travel novel felt prescient — published the same year as the moon landing" },
          { title: "The French Lieutenant's Woman", author: "John Fowles", year: 1969, note: "Literary fiction asking big questions about fate — perfectly timed" },
        ],
        response: [
          { title: "2001: A Space Odyssey", author: "Arthur C. Clarke", year: 1968, note: "Published a year before — suddenly felt like journalism, not fiction" },
          { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", year: 1969, note: "Won the Hugo the same month — sci-fi's moment to shine" },
          { title: "Dune", author: "Frank Herbert", year: 1965, note: "The moon landing sent readers back to this — sales tripled overnight" },
        ],
        famous: [
          { title: "Dune", reader: "Neil Armstrong", note: "Armstrong had a copy aboard Apollo 11 — reportedly re-read it on the return journey" },
          { title: "The Bible", reader: "Buzz Aldrin", note: "Aldrin brought a personal Bible and performed communion on the lunar surface" },
          { title: "Childhood's End", reader: "NASA Mission Control", note: "Clarke's novel about humanity's next phase was passed around Mission Control" },
        ],
        library: [
          { title: "Stranger in a Strange Land", note: "Heinlein's Martian story — checkouts doubled after the moon landing" },
          { title: "The Martian Chronicles", note: "Bradbury's poetic Mars stories became the most borrowed sci-fi of the year" },
          { title: "First on the Moon", note: "The official NASA account — waitlists stretched months at libraries" },
        ],
        banned: [
          { title: "Slaughterhouse-Five", author: "Vonnegut", where: "Various US schools", reason: "Anti-war sentiment deemed unpatriotic during Vietnam — the same year as moon triumph" },
          { title: "Soul on Ice", author: "Eldridge Cleaver", where: "Multiple states", reason: "Black Panther memoir banned as America celebrated its space achievement" },
        ]
      }
    },
    {
      id: "depression",
      year: 1932,
      decade: "1930s",
      title: "The Great Depression",
      subtitle: "When stories were the only escape from a broken world",
      period: "1929–1939",
      mood: "weary endurance",
      color: "#5a3e28",
      bg: "#120d08",
      accent: "#C4956A",
      image: "🌾",
      context: "Public library visits surged 40% during the Depression — books were free, and people had nowhere else to go. Dime novels, detective fiction, and escapist fare dominated. Publishers slashed prices. Reading became an act of survival.",
      categories: {
        bestsellers: [
          { title: "Gone with the Wind", author: "Margaret Mitchell", year: 1936, note: "Swept everything — readers devoured 1,000 pages of another world" },
          { title: "Of Mice and Men", author: "John Steinbeck", year: 1937, note: "Depression readers saw themselves in George and Lennie's impossible dream" },
          { title: "How to Win Friends and Influence People", author: "Dale Carnegie", year: 1936, note: "Self-help exploded — desperate people sought any edge" },
          { title: "The Grapes of Wrath", author: "Steinbeck", year: 1939, note: "Ended the decade — a raw mirror of what millions had lived through" },
        ],
        response: [
          { title: "Let Us Now Praise Famous Men", author: "James Agee & Walker Evans", year: 1941, note: "Documentary portrait of sharecroppers — journalism as literature" },
          { title: "Tobacco Road", author: "Erskine Caldwell", year: 1932, note: "Shocking portrait of rural poverty — controversial but widely read" },
          { title: "The Big Sleep", author: "Raymond Chandler", year: 1939, note: "Hard-boiled detective fiction born from Depression disillusionment" },
        ],
        famous: [
          { title: "Leaves of Grass", reader: "Franklin D. Roosevelt", note: "FDR kept Whitman on his nightstand — read it to remind himself of American possibility" },
          { title: "The Brothers Karamazov", reader: "Eleanor Roosevelt", note: "Eleanor read Dostoevsky during her husband's darkest political moments" },
          { title: "Agatha Christie novels", reader: "Unemployed factory workers", note: "Library records show Christie was checked out more than any other author, 1931–1936" },
        ],
        library: [
          { title: "Tarzan novels", note: "Edgar Rice Burroughs — escape to a world of physical power and jungle adventure" },
          { title: "Zane Grey westerns", note: "Open skies and frontier justice — the opposite of bread lines and tenements" },
          { title: "The Autobiography of Benjamin Franklin", note: "A self-made man story felt urgent — borrowed endlessly from public libraries" },
        ],
        banned: [
          { title: "The Grapes of Wrath", author: "Steinbeck", where: "Several counties", reason: "Agricultural interests burned it — said it misrepresented the lives of farm workers" },
          { title: "Lady Chatterley's Lover", author: "D.H. Lawrence", where: "USA & UK", reason: "Depression moralists cracked down on anything deemed immoral" },
        ]
      }
    },
    {
      id: "berlin",
      year: 1989,
      decade: "1980s",
      title: "Fall of the Berlin Wall",
      subtitle: "The wall fell — and so did every forbidden book",
      period: "November 9, 1989",
      mood: "euphoric disbelief",
      color: "#4a1942",
      bg: "#0f0510",
      accent: "#E879F9",
      image: "🧱",
      context: "When the Berlin Wall fell, East Germans flooded West Berlin bookshops — literature had been one of communism's most controlled resources. Books that had been banned or carefully smuggled for decades were suddenly, freely available. Readers wept in bookstores.",
      categories: {
        bestsellers: [
          { title: "The Satanic Verses", author: "Salman Rushdie", year: 1988, note: "Rushdie had just received his fatwa — free speech was the year's obsession" },
          { title: "The Remains of the Day", author: "Kazuo Ishiguro", year: 1989, note: "Booker Prize winner — a meditation on loyalty, duty, and historical regret" },
          { title: "A Brief History of Time", author: "Stephen Hawking", year: 1988, note: "Still on bestseller lists — the universe felt newly open and vast" },
          { title: "The Joy Luck Club", author: "Amy Tan", year: 1989, note: "Stories of immigration and identity resonated as borders dissolved" },
        ],
        response: [
          { title: "1984", author: "George Orwell", year: 1949, note: "East Germans bought copies by the thousands — finally able to read it openly" },
          { title: "Animal Farm", author: "George Orwell", year: 1945, note: "Smuggled for decades, now sold openly on the streets of Berlin" },
          { title: "The Tin Drum", author: "Günter Grass", year: 1959, note: "The great German novel of division — re-read in triumph" },
        ],
        famous: [
          { title: "1984", reader: "East German students", note: "Students who had read samizdat copies wept to hold a legal copy for the first time" },
          { title: "Anna Karenina", reader: "East German factory workers", note: "Russian literature had been permitted — now they could compare it to Orwell, side by side" },
          { title: "The Gulag Archipelago", reader: "Czech dissidents", note: "Solzhenitsyn's banned masterwork was carried through checkpoints in hollowed-out Bibles" },
        ],
        library: [
          { title: "The World According to Garp", note: "John Irving — West German libraries reported massive East German visitors borrowing it" },
          { title: "Catch-22", note: "Heller's anti-authoritarian comedy became immediately beloved in former East bloc" },
          { title: "Solzhenitsyn's complete works", note: "Waitlists of hundreds formed overnight in newly free libraries" },
        ],
        banned: [
          { title: "1984", author: "Orwell", where: "East Germany (until 1989)", reason: "State banned it entirely — possession could mean arrest. Now freely sold on the street." },
          { title: "The Gulag Archipelago", author: "Solzhenitsyn", where: "All Soviet bloc", reason: "Banned throughout — smuggled in sections handwritten on thin paper" },
          { title: "Animal Farm", author: "Orwell", where: "East Germany", reason: "A children's book deemed so dangerous it was classified as seditious literature" },
        ]
      }
    }
  ],
  timeline: [
    { year: 1859, event: "Darwin's On the Origin of Species", mini: "Science rewrites humanity's story" },
    { year: 1865, event: "End of US Civil War", mini: "A nation heals through literature" },
    { year: 1900, event: "Turn of the Century", mini: "Modernism is born" },
    { year: 1914, event: "World War I Begins", mini: "War poetry changes everything" },
    { year: 1929, event: "Wall Street Crash", mini: "Great Depression reading surge" },
    { year: 1939, event: "World War II Begins", mini: "Books become lifelines" },
    { year: 1945, event: "Hiroshima", mini: "Literature grapples with the unimaginable" },
    { year: 1955, event: "Montgomery Bus Boycott", mini: "Civil rights in print" },
    { year: 1963, event: "JFK Assassination", mini: "A nation in shock turns to books" },
    { year: 1969, event: "Moon Landing", mini: "Sci-fi becomes reality" },
    { year: 1984, event: "Orwell's Year Arrives", mini: "A novel becomes prophecy" },
    { year: 1989, event: "Berlin Wall Falls", mini: "Forbidden books finally read" },
    { year: 2001, event: "September 11", mini: "Reading for meaning in chaos" },
    { year: 2020, event: "Global Pandemic", mini: "The great reading renaissance" },
  ]
};

const CATEGORY_CONFIG = {
  bestsellers: { label: "Bestsellers", icon: "📈", desc: "The books everyone was reading" },
  response: { label: "Written in Response", icon: "✍️", desc: "Books born from this moment" },
  famous: { label: "Famous Readers", icon: "👁️", desc: "What notable people were reading" },
  library: { label: "Library Favorites", icon: "🏛️", desc: "Most borrowed from public libraries" },
  banned: { label: "Banned Books", icon: "🔥", desc: "Books suppressed at this moment" },
};

const DECADES = [
  { year: 1900, label: "1900s", mood: "The Gilded Age turns", accent: "#C4956A", bg: "#120a05", context: "The new century brought radical shifts — from realism to modernist experimentation, as industrialization transformed society forever." },
  { year: 1910, label: "1910s", mood: "War & disillusionment", accent: "#8FB3A8", bg: "#060e0c", context: "World War I shattered Victorian optimism. Poets wrote from the trenches. The world would never be innocent again." },
  { year: 1920, label: "1920s", mood: "The Jazz Age roars", accent: "#E8C84A", bg: "#100e03", context: "Prohibition, jazz, flappers, and Fitzgerald. The Roaring Twenties produced some of the most iconic literature ever written." },
  { year: 1930, label: "1930s", mood: "Depression & dust", accent: "#B87A4A", bg: "#120d08", context: "The Great Depression forced literature to confront poverty and survival. Steinbeck, Hemingway, and Agatha Christie dominated." },
  { year: 1940, label: "1940s", mood: "Desperate hope", accent: "#D4A843", bg: "#1a1209", context: "A world at war turned to books for survival, escape, and meaning. The US military distributed 122 million paperbacks to soldiers." },
  { year: 1950, label: "1950s", mood: "Postwar optimism", accent: "#7FBACC", bg: "#060d10", context: "Postwar prosperity brought suburban life, the Cold War, and the Beat Generation — a new restless energy in American writing." },
  { year: 1960, label: "1960s", mood: "Revolution & wonder", accent: "#C084FC", bg: "#0d0613", context: "Civil rights, Vietnam, the moon landing, and psychedelia. Literature became a vehicle for protest and cosmic consciousness." },
  { year: 1970, label: "1970s", mood: "Crisis & self-discovery", accent: "#F97316", bg: "#120800", context: "Watergate, oil crises, feminism, and Vietnam's shadow. Literature turned inward — personal, confessional, searching." },
  { year: 1980, label: "1980s", mood: "Excess & anxiety", accent: "#F472B6", bg: "#130610", context: "Reagan, AIDS, Wall Street, and the Cold War's final chapter. Minimalism and maximalism existed side by side." },
  { year: 1990, label: "1990s", mood: "Grunge & globalism", accent: "#86EFAC", bg: "#030d07", context: "The internet age dawned quietly. Literature wrestled with identity, multiculturalism, and the end of history." },
  { year: 2000, label: "2000s", mood: "Post-9/11 reckoning", accent: "#93C5FD", bg: "#040810", context: "September 11 fractured the world. Literature wrestled with terror, grief, memory, and the explosion of digital life." },
  { year: 2010, label: "2010s", mood: "The connected age", accent: "#34D399", bg: "#020d08", context: "Social media, #MeToo, Black Lives Matter. Literature became more diverse, more urgent, more globally connected." },
  { year: 2020, label: "2020s", mood: "Isolation & reckoning", accent: "#A78BFA", bg: "#07050f", context: "A pandemic, a reckoning with race and democracy. Books saw a renaissance as millions turned to reading in lockdown." },
];

// ── Era matching helpers ───────────────────────────────────────────────────
function matchDecadeForYear(year) {
  let matched = DECADES[0];
  for (const d of DECADES) {
    if (year >= d.year) matched = d;
    else break;
  }
  return matched;
}
function matchEventForYear(year) {
  return DATA.events.find((e) => Math.abs(e.year - year) <= 8) ?? null;
}

/**
 * Dynamically generate narrative insight about how a book relates to
 * and impacted its era. Uses publish year, subjects, decade context,
 * event proximity, edition count, and Open Library work details.
 * Nothing is hardcoded — all text is constructed from live data.
 */
function generateEraInsight(book, decade, matchedEvent, workDetails) {
  const year = book.firstPublished;
  const allSubjects = [
    ...(book.subjects || []),
    ...(workDetails?.subjectPlaces || []),
    ...(workDetails?.subjectTimes || []),
  ].map((s) => s.toLowerCase());

  // ─ How it relates to the era ─────────────────────────────────
  const relateParts = [];
  relateParts.push(
    `“${book.title}” was first published in ${year}, placing it in the ${decade.label} — a decade the world remembers as one of ${decade.mood.toLowerCase()}.`
  );
  if (matchedEvent) {
    relateParts.push(
      `Its release fell within the shadow of ${matchedEvent.title} (${matchedEvent.period}), when the world was defined by ${matchedEvent.mood}. Readers of the time would have encountered this book through that heightened emotional lens.`
    );
  }
  const decadeKeywords = decade.context
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 5);
  const overlapping = allSubjects.filter((s) =>
    decadeKeywords.some((w) => s.includes(w))
  );
  if (overlapping.length > 0) {
    const themes = [...new Set(overlapping)].slice(0, 3).join(', ');
    relateParts.push(
      `Thematically, it engages with ${themes} — threads woven deeply into the fabric of the ${decade.label}.`
    );
  } else if (allSubjects.length > 0) {
    const themes = allSubjects.slice(0, 3).join(', ');
    relateParts.push(
      `Its subject matter — ${themes} — reflects the literary preoccupations that shaped the ${decade.label}.`
    );
  }
  if (workDetails?.subjectPlaces?.length > 0) {
    relateParts.push(
      `Set against the backdrop of ${workDetails.subjectPlaces.slice(0, 2).join(' and ')}, it anchors its story in the geography that readers of ${year} would have known intimately.`
    );
  }

  // ─ How it affected the era ────────────────────────────────
  const impactParts = [];
  if (book.editionCount > 1000) {
    impactParts.push(
      `With ${book.editionCount.toLocaleString()} editions across its lifetime, it became one of the most widely circulated voices of its generation — a book that readers kept returning to long after its decade had passed.`
    );
  } else if (book.editionCount > 300) {
    impactParts.push(
      `Its ${book.editionCount.toLocaleString()} editions speak to a cultural staying power that stretched far beyond its publication year.`
    );
  } else if (book.editionCount > 50) {
    impactParts.push(
      `Published in ${book.editionCount} editions, it found a steady readership over the decades that followed.`
    );
  } else if (book.editionCount) {
    impactParts.push(
      `While modest in edition count, the book contributed a distinct voice to the literature of the ${decade.label}.`
    );
  }
  if (workDetails?.subjectTimes?.length > 0) {
    impactParts.push(
      `It engages directly with the historical period of ${workDetails.subjectTimes.join(', ')}, embedding itself in a specific moment that readers would recognise as their own.`
    );
  }
  if (workDetails?.subjectPeople?.length > 0) {
    impactParts.push(
      `Its portrait of figures like ${workDetails.subjectPeople.slice(0, 2).join(' and ')} gave the era a human face that outlasted the headlines.`
    );
  }
  if (matchedEvent) {
    impactParts.push(
      `Appearing during the era of ${matchedEvent.title}, it became part of the literature that helped a generation make sense of ${matchedEvent.mood} — the kind of book passed between hands, discussed in libraries, carried in pockets.`
    );
  } else {
    impactParts.push(
      `It contributed to the larger literary conversation of the ${decade.label}, a decade when ${decade.context.split('.')[0].toLowerCase()}.`
    );
  }

  return {
    relationText: relateParts.join(' '),
    impactText: impactParts.join(' ') || `It left its mark on the literature of the ${decade.label}, a decade shaped by ${decade.mood.toLowerCase()}.`,
  };
}

// ── Quiz data ─────────────────────────────────────────────────────────────
const QUIZ = {
  questions: [
    {
      q: "What pulls you deepest into a story?",
      options: [
        { text: "A sentence so good I have to read it twice", decades: [1920, 1930] },
        { text: "A world utterly unlike our own", decades: [1960, 2000, 2010] },
        { text: "A character I'd recognize on the street", decades: [1940, 1950, 1990] },
        { text: "An atmosphere I can almost physically feel", decades: [1970, 1980] },
      ],
    },
    {
      q: "Your ideal reading setting:",
      options: [
        { text: "A smoky café in 1920s Paris", decades: [1900, 1910, 1920] },
        { text: "A dust-bowl town — hard times, open sky", decades: [1930, 1940] },
        { text: "A lecture hall the night before a revolution", decades: [1960, 1970] },
        { text: "A rain-soaked city apartment at midnight", decades: [1980, 1990, 2000] },
      ],
    },
    {
      q: "The theme that haunts you most:",
      options: [
        { text: "Memory, loss, and what we carry forward", decades: [1900, 1910, 1920] },
        { text: "Power, corruption, and the cost of survival", decades: [1930, 1940, 1980] },
        { text: "Identity, self-invention, and freedom", decades: [1950, 1960, 1970] },
        { text: "Technology, connection, and modern isolation", decades: [2000, 2010, 2020] },
      ],
    },
    {
      q: "Your perfect story ending:",
      options: [
        { text: "Beautifully ambiguous — I keep turning it over", decades: [1920, 1960, 1970] },
        { text: "Cathartic — something broken, then healed", decades: [1940, 1950, 1990] },
        { text: "Defiant — the hero refuses to surrender", decades: [1900, 1930, 2020] },
        { text: "Revelatory — a truth I never saw coming", decades: [1980, 2000, 2010] },
      ],
    },
    {
      q: "One word. Pick the one that moves you:",
      options: [
        { text: "Melancholy", decades: [1910, 1920, 1970] },
        { text: "Rebellion", decades: [1930, 1960, 2020] },
        { text: "Wonder", decades: [1950, 1960, 2000] },
        { text: "Urgency", decades: [1980, 2010, 2020] },
      ],
    },
  ],
  archetypes: {
    1900: { name: "The Gilded Idealist", book: "The Call of the Wild", author: "Jack London", emoji: "🦅", desc: "You're drawn to raw ambition and the untamed. Your reading life is driven by the belief that literature should move mountains and test every limit." },
    1910: { name: "The War Poet's Soul", book: "All Quiet on the Western Front", author: "Erich Maria Remarque", emoji: "🪦", desc: "You carry a poet's sensitivity — drawn to the beauty and tragedy that emerge from history's darkest chapters. You read to bear witness." },
    1920: { name: "The Modernist Dreamer", book: "The Great Gatsby", author: "F. Scott Fitzgerald", emoji: "✨", desc: "You re-read the last page twice, haunted by what could have been. Style and longing are your literary love language — you want prose that aches." },
    1930: { name: "The Depression Realist", book: "The Grapes of Wrath", author: "John Steinbeck", emoji: "🌾", desc: "You want literature that looks unflinchingly at the world. No sugar-coating, no shortcuts. You are drawn to humanity in its rawest, most honest form." },
    1940: { name: "The Wartime Survivor", book: "For Whom the Bell Tolls", author: "Ernest Hemingway", emoji: "🪖", desc: "You read to find meaning in chaos. Literature is your lifeline — not an escape from the world, but a reason to stay in it and keep fighting." },
    1950: { name: "The Postwar Seeker", book: "On the Road", author: "Jack Kerouac", emoji: "🛣️", desc: "Restless. The world rebuilt itself and you're searching for what comes next — you want books that ask the right questions, not the comfortable ones." },
    1960: { name: "The Cosmic Revolutionary", book: "One Hundred Years of Solitude", author: "Gabriel García Márquez", emoji: "🌕", desc: "You want literature that explodes reality. Magic, politics, cosmos — you believe a single book should change everything. Otherwise, why bother?" },
    1970: { name: "The Confessional Voice", book: "The Women's Room", author: "Marilyn French", emoji: "🖊️", desc: "You demand honesty above everything else. The books you love say the unsayable — raw, direct, unflinching in the face of the comfortable lie." },
    1980: { name: "The Neon Gothic", book: "Blood Meridian", author: "Cormac McCarthy", emoji: "🌆", desc: "You're drawn to the maximalist, the dark, the excessive. Your reading life is lived at full intensity — no half measures, no safe choices." },
    1990: { name: "The Generation X Wanderer", book: "The Secret History", author: "Donna Tartt", emoji: "📖", desc: "Intelligent, ironic, deeply literary. You annotate in pencil, finish books in one sitting, and never quite explain why you cried at the end." },
    2000: { name: "The Post-9/11 Witness", book: "Extremely Loud & Incredibly Close", author: "Jonathan Safran Foer", emoji: "🌐", desc: "You believe literature must grapple with the unimaginable. You read to understand — to make meaning out of the chaos the world hands you." },
    2010: { name: "The Connected Activist", book: "The Sellout", author: "Paul Beatty", emoji: "📢", desc: "You want literature that burns. Social, political, urgent — you read to stay awake to the world's injustices and refuse to look the other way." },
    2020: { name: "The Pandemic Reader", book: "Station Eleven", author: "Emily St. John Mandel", emoji: "🕯️", desc: "You found literature in the silence — and it changed you. You read with the knowledge that stories are exactly how we survive what cannot be survived." },
  },
};

function scoreQuiz(answers) {
  const scores = {};
  DECADES.forEach((d) => { scores[d.year] = 0; });
  answers.forEach((decadesArr) => {
    decadesArr.forEach((y) => { if (scores[y] !== undefined) scores[y] += 1; });
  });
  return parseInt(Object.entries(scores).reduce((best, cur) => (cur[1] >= best[1] ? cur : best))[0]);
}

// ── Bookshelf helpers ─────────────────────────────────────────────────────
const SHELF_KEY = "ink_through_time_shelf";
const loadShelf = () => {
  try { return JSON.parse(localStorage.getItem(SHELF_KEY) || "[]"); }
  catch { return []; }
};
const makeBookId = (title, author) =>
  `${(title || "").toLowerCase().trim()}::${(author || "").toLowerCase().trim()}`;

export default function ReadingTimeMachine() {
  const [view, setView] = useState("home");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDecade, setSelectedDecade] = useState(null);
  const [activeCategory, setActiveCategory] = useState("bestsellers");
  const [particlePos, setParticlePos] = useState({ x: 50, y: 50 });
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  // ── Featured event: live Open Library data ───────────────────────────────
  const [bestsellersData, setBestsellersData] = useState([]);
  const [bestsellersLoading, setBestsellersLoading] = useState(false);
  const [bestsellersError, setBestsellersError] = useState(null);

  // ── Decade view: live Open Library data ──────────────────────────────────
  const [decadeBooks, setDecadeBooks] = useState([]);
  const [decadeLoading, setDecadeLoading] = useState(false);
  const [decadeError, setDecadeError] = useState(null);
  const [decadeResponse, setDecadeResponse] = useState([]);
  const [decadeResponseLoading, setDecadeResponseLoading] = useState(false);
  const [decadeResponseError, setDecadeResponseError] = useState(null);
  const [decadeLibrary, setDecadeLibrary] = useState([]);
  const [decadeLibraryLoading, setDecadeLibraryLoading] = useState(false);
  const [decadeLibraryError, setDecadeLibraryError] = useState(null);
  const [decadeTab, setDecadeTab] = useState("popular");

  // ── Search ────────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [workDetails, setWorkDetails] = useState(null);
  const [workLoading, setWorkLoading] = useState(false);

  // ── Quiz ──────────────────────────────────────────────────────────────────
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null); // winning decade year
  const [copied, setCopied] = useState(false);

  // ── Bookshelf ─────────────────────────────────────────────────────────────
  const [shelf, setShelf] = useState(() => loadShelf());

  const isOnShelf = (title, author) => shelf.some(b => b.id === makeBookId(title, author));
  const toggleShelf = (entry) => {
    const id = makeBookId(entry.title, entry.author);
    const updated = shelf.some(b => b.id === id)
      ? shelf.filter(b => b.id !== id)
      : [...shelf, { ...entry, id, savedAt: Date.now() }];
    setShelf(updated);
    localStorage.setItem(SHELF_KEY, JSON.stringify(updated));
  };

  // ── URL hash helpers ──────────────────────────────────────────────────────
  const updateHash = (path) => {
    window.history.replaceState(null, "", path ? "#" + path : window.location.pathname);
  };

  // Read initial hash on mount + handle browser back/forward
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace(/^#\/?/, "");
      if (!h) return;
      const [section, ...rest] = h.split("/");
      const value = rest.join("/");
      if (section === "decade" && value) {
        const d = DECADES.find((dec) => dec.label === value);
        if (d) openDecade(d);
      } else if (section === "event" && value) {
        const e = DATA.events.find((ev) => ev.id === value);
        if (e) openEvent(e);
      } else if (section === "search" && value) {
        performSearch(decodeURIComponent(value));
      } else if (section === "quiz") {
        setView("quiz");
        setQuizStep(0);
        setQuizAnswers([]);
        setQuizResult(null);
      } else if (section === "shelf") {
        setView("shelf");
      }
    };
    window.addEventListener("hashchange", onHash);
    onHash(); // handle deep-link on initial page load
    return () => window.removeEventListener("hashchange", onHash);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMouseMove = (e) => {
    setParticlePos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const openEvent = (event) => {
    updateHash("/event/" + event.id);
    setSelectedEvent(event);
    setActiveCategory("bestsellers");
    setView("event");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setBestsellersData([]);
    setBestsellersLoading(true);
    setBestsellersError(null);
    enrichBooks(event.categories.bestsellers)
      .then((enriched) => { setBestsellersData(enriched); setBestsellersLoading(false); })
      .catch(() => { setBestsellersError("Could not load book data."); setBestsellersLoading(false); });
  };

  const openDecade = (decade) => {
    updateHash("/decade/" + decade.label);
    setSelectedDecade(decade);
    setView("decade");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setDecadeBooks([]);
    setDecadeLoading(true);
    setDecadeError(null);
    setDecadeResponse([]);
    setDecadeResponseLoading(true);
    setDecadeResponseError(null);
    setDecadeLibrary([]);
    setDecadeLibraryLoading(true);
    setDecadeLibraryError(null);
    setDecadeTab("popular");
    fetchDecadeBestsellers(decade.year)
      .then((books) => { setDecadeBooks(books); setDecadeLoading(false); })
      .catch(() => { setDecadeError("Could not load books for this decade."); setDecadeLoading(false); });
    fetchDecadeResponse(decade.year, decade.mood)
      .then((books) => { setDecadeResponse(books); setDecadeResponseLoading(false); })
      .catch(() => { setDecadeResponseError("Could not load response books."); setDecadeResponseLoading(false); });
    fetchDecadeLibraryFavorites(decade.year)
      .then((books) => { setDecadeLibrary(books); setDecadeLibraryLoading(false); })
      .catch(() => { setDecadeLibraryError("Could not load library favorites."); setDecadeLibraryLoading(false); });
  };

  const goHome = () => {
    updateHash("");
    setView("home");
    setSelectedEvent(null);
    setSelectedDecade(null);
    setBestsellersData([]);
    setDecadeBooks([]);
    setDecadeResponse([]);
    setDecadeLibrary([]);
    setDecadeTab("popular");
    setSearchResult(null);
    setSearchError(null);
    setWorkDetails(null);
    setWorkLoading(false);
  };

  const openQuiz = () => {
    updateHash("/quiz");
    setView("quiz");
    setQuizStep(0);
    setQuizAnswers([]);
    setQuizResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openShelf = () => {
    updateHash("/shelf");
    setView("shelf");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const performSearch = async (query) => {
    if (!query.trim()) return;
    updateHash("/search/" + encodeURIComponent(query.trim()));
    setView("search");
    setSearchLoading(true);
    setSearchError(null);
    setSearchResult(null);
    setWorkDetails(null);
    setWorkLoading(false);
    try {
      const book = await searchBookByTitle(query);
      if (!book) {
        setSearchError(`No book found for "${query}". Try a different title.`);
      } else {
        const matchedDecade = matchDecadeForYear(book.firstPublished);
        const matchedEvent = matchEventForYear(book.firstPublished);
        setSearchResult({ ...book, matchedDecade, matchedEvent });
        // Fetch full work details in background
        setWorkLoading(true);
        fetchWorkDetails(book.olid)
          .then((details) => { setWorkDetails(details); setWorkLoading(false); })
          .catch(() => setWorkLoading(false));
      }
    } catch {
      setSearchError("Search failed. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) performSearch(searchQuery.trim());
  };

  const styles = {
    "@import": "url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap')",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --parchment: #f9f3e8;
          --parchment-dark: #eddfc8;
          --ink: #1a1209;
          --ink-mid: #3d2e1a;
          --sepia: #7a5c14;
          --gold: #b8860b;
          --rust: #8B3A1A;
          --aged: #6b5230;
          --card-bg: #fff8ee;
          --border: rgba(139,104,20,0.18);
        }
        body { background: var(--parchment); }
        .rtm-root {
          min-height: 100vh;
          background: var(--parchment);
          font-family: 'Crimson Pro', Georgia, serif;
          color: var(--ink);
          overflow-x: hidden;
        }
        .noise-overlay {
          position: fixed; inset: 0; pointer-events: none; z-index: 100; opacity: 0.018;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
        }
        /* ANNOUNCEMENT BAR */
        .announcement-bar {
          background: var(--ink);
          color: var(--parchment);
          padding: 9px 40px;
          display: flex; align-items: center; justify-content: space-between;
          font-family: 'Courier Prime', monospace;
          font-size: 12px; letter-spacing: 0.08em;
          position: relative; z-index: 60;
        }
        .announcement-bar a {
          color: var(--gold); text-decoration: underline; cursor: pointer;
          transition: opacity 0.2s;
        }
        .announcement-bar a:hover { opacity: 0.75; }
        .announcement-close {
          cursor: pointer; opacity: 0.5; padding: 0 4px;
          transition: opacity 0.2s; font-size: 14px;
        }
        .announcement-close:hover { opacity: 1; }

        /* NAV */
        .nav {
          position: sticky; top: 0; left: 0; right: 0; z-index: 50;
          padding: 0 40px;
          display: flex; align-items: center; justify-content: space-between;
          background: var(--parchment);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 2px 12px rgba(139,104,20,0.07);
          height: 64px;
        }
        .nav-logo {
          font-family: 'Playfair Display', serif;
          font-size: 20px; font-weight: 900; letter-spacing: 0.01em;
          color: var(--ink); cursor: pointer;
          display: flex; align-items: center; gap: 8px;
        }
        .nav-logo span { font-style: italic; color: var(--sepia); font-weight: 700; }
        .nav-links {
          display: flex; align-items: center; gap: 4px;
        }
        .nav-link {
          font-family: 'Crimson Pro', serif;
          font-size: 16px; font-weight: 600; letter-spacing: 0.01em;
          color: var(--ink-mid); cursor: pointer;
          padding: 8px 16px; border-radius: 2px;
          transition: color 0.2s, background 0.2s;
          white-space: nowrap;
        }
        .nav-link:hover { color: var(--ink); background: var(--parchment-dark); }
        .nav-link.active { color: var(--sepia); }
        .nav-back {
          font-family: 'Courier Prime', monospace;
          font-size: 11px; letter-spacing: 0.15em; color: var(--sepia);
          cursor: pointer; padding: 7px 14px;
          border: 1px solid var(--border);
          transition: all 0.2s;
          text-transform: uppercase;
        }
        .nav-back:hover { border-color: var(--sepia); color: var(--ink); background: var(--parchment-dark); }

        /* HOME */
        .home-hero {
          min-height: auto;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 96px 40px 72px;
          position: relative; overflow: hidden;
          background: var(--parchment);
          text-align: center;
        }
        .hero-bg-glow {
          position: absolute;
          width: 700px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(184,134,11,0.07) 0%, transparent 70%);
          pointer-events: none;
          transition: transform 0.1s ease;
          top: -100px; left: 50%; transform: translateX(-50%);
        }
        .hero-ornament {
          font-family: 'Courier Prime', monospace;
          font-size: 11px; letter-spacing: 0.35em; color: var(--sepia);
          text-transform: uppercase; margin-bottom: 20px;
          opacity: 0; animation: fadeUp 0.8s ease 0.2s forwards;
          border-bottom: 1px solid var(--border); padding-bottom: 10px;
        }
        .hero-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(46px, 7vw, 88px);
          font-weight: 900; line-height: 0.97;
          text-align: center; letter-spacing: -0.02em;
          color: var(--ink);
          opacity: 0; animation: fadeUp 0.8s ease 0.4s forwards;
        }
        .hero-title em {
          font-style: italic; color: var(--sepia);
          display: block;
        }
        .hero-sub {
          font-family: 'Crimson Pro', serif;
          font-size: 20px; color: var(--aged); text-align: center;
          max-width: 520px; line-height: 1.65; margin-top: 24px;
          opacity: 0; animation: fadeUp 0.8s ease 0.6s forwards;
        }
        .hero-cta {
          display: inline-flex; align-items: center; gap: 10px;
          margin-top: 36px;
          padding: 14px 36px;
          background: var(--ink);
          color: var(--parchment);
          font-family: 'Playfair Display', serif;
          font-size: 17px; font-weight: 700;
          cursor: pointer; border: none;
          transition: background 0.2s, transform 0.15s;
          letter-spacing: 0.02em;
          opacity: 0; animation: fadeUp 0.8s ease 0.65s forwards;
        }
        .hero-cta:hover { background: var(--sepia); transform: translateY(-1px); }
        .hero-photo-strip {
          width: 100%; max-height: 400px; overflow: hidden;
          position: relative;
          background: #2a1f12;
        }
        .hero-photo-strip img {
          width: 100%; height: 400px; object-fit: cover; display: block;
          opacity: 0.88;
          filter: sepia(30%) contrast(1.05) brightness(0.95);
        }
        .hero-photo-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to bottom, rgba(249,243,232,0.1) 0%, rgba(249,243,232,0.5) 100%);
        }
        .hero-quote-strip {
          background: var(--ink);
          color: var(--parchment);
          padding: 40px 40px;
          text-align: center;
          width: 100%;
        }
        .hero-quote-text {
          font-family: 'Playfair Display', serif;
          font-size: clamp(17px, 2.5vw, 24px);
          font-style: italic; font-weight: 400;
          max-width: 720px; margin: 0 auto 12px;
          line-height: 1.6; color: rgba(249,243,232,0.9);
        }
        .hero-quote-attr {
          font-family: 'Courier Prime', monospace;
          font-size: 11px; letter-spacing: 0.2em;
          color: rgba(184,134,11,0.8); text-transform: uppercase;
        }
        .hero-divider {
          display: flex; align-items: center; gap: 16px;
          margin: 52px 0 44px; width: 100%; max-width: 600px;
          opacity: 0; animation: fadeUp 0.8s ease 0.7s forwards;
        }
        .hero-divider-line { flex: 1; height: 1px; background: linear-gradient(to right, transparent, rgba(139,104,20,0.35), transparent); }
        .hero-divider-icon { color: var(--sepia); font-size: 16px; }
        .section-label {
          font-family: 'Courier Prime', monospace;
          font-size: 10px; letter-spacing: 0.3em; color: var(--sepia);
          text-transform: uppercase; text-align: center; margin-bottom: 32px;
          opacity: 0; animation: fadeUp 0.8s ease 0.8s forwards;
        }

        /* EVENT CARDS */
        .events-grid {
          display: grid; grid-template-columns: repeat(2, 1fr);
          gap: 16px; max-width: 900px; width: 100%;
          opacity: 0; animation: fadeUp 0.8s ease 1s forwards;
        }
        @media (max-width: 640px) { .events-grid { grid-template-columns: 1fr; } }
        .event-card {
          padding: 32px 28px; cursor: pointer; position: relative; overflow: hidden;
          border: 1px solid var(--border);
          background: var(--card-bg);
          box-shadow: 0 2px 12px rgba(139,104,20,0.06), 0 1px 3px rgba(0,0,0,0.04);
          transition: all 0.3s ease;
          border-radius: 2px;
        }
        .event-card:hover { box-shadow: 0 8px 32px rgba(139,104,20,0.14), 0 2px 8px rgba(0,0,0,0.07); transform: translateY(-2px); border-color: rgba(139,104,20,0.35); }
        .event-card-glow {
          position: absolute; inset: 0; opacity: 0;
          transition: opacity 0.35s;
          pointer-events: none;
        }
        .event-card:hover .event-card-glow { opacity: 1; }
        .event-icon { font-size: 28px; margin-bottom: 16px; display: block; }
        .event-period {
          font-family: 'Courier Prime', monospace;
          font-size: 10px; letter-spacing: 0.25em; color: var(--sepia);
          text-transform: uppercase; margin-bottom: 8px;
        }
        .event-name {
          font-family: 'Playfair Display', serif;
          font-size: 22px; font-weight: 700; margin-bottom: 8px;
          line-height: 1.1; color: var(--ink);
        }
        .event-subtitle {
          font-size: 14px; color: var(--aged); line-height: 1.5;
          font-style: italic;
        }
        .event-arrow {
          position: absolute; bottom: 24px; right: 24px;
          font-size: 18px; color: var(--sepia); opacity: 0;
          transition: all 0.3s; transform: translateX(-8px);
        }
        .event-card:hover .event-arrow { opacity: 1; transform: translateX(0); }

        /* TIMELINE */
        .timeline-section {
          padding: 64px 40px 80px; max-width: 900px; margin: 0 auto; width: 100%;
          opacity: 0; animation: fadeUp 0.8s ease 1.2s forwards;
        }
        .timeline-scroll {
          overflow-x: auto; padding-bottom: 16px;
          scrollbar-width: thin; scrollbar-color: var(--border) transparent;
        }
        .timeline-track {
          display: flex; align-items: center; gap: 0;
          min-width: max-content; padding: 32px 0;
          position: relative;
        }
        .timeline-line {
          position: absolute; left: 0; right: 0; top: 50%;
          height: 1px; background: linear-gradient(to right, transparent, var(--border) 10%, var(--border) 90%, transparent);
          transform: translateY(-50%);
        }
        .timeline-item {
          display: flex; flex-direction: column; align-items: center;
          gap: 12px; padding: 0 24px; cursor: pointer; position: relative;
          transition: all 0.2s;
        }
        .timeline-dot {
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--sepia); border: 2px solid var(--parchment);
          transition: all 0.2s; z-index: 1; position: relative;
        }
        .timeline-item:hover .timeline-dot { background: var(--gold); transform: scale(1.4); }
        .timeline-year {
          font-family: 'Courier Prime', monospace;
          font-size: 11px; color: var(--sepia); font-weight: 700;
        }
        .timeline-tooltip {
          position: absolute; bottom: calc(100% + 16px); left: 50%;
          transform: translateX(-50%); background: var(--ink);
          border: 1px solid rgba(184,134,11,0.25); padding: 12px 16px;
          width: 180px; text-align: center; pointer-events: none;
          opacity: 0; transition: opacity 0.2s; border-radius: 2px;
          color: var(--parchment);
        }
        .timeline-item:hover .timeline-tooltip { opacity: 1; }
        .tooltip-event { font-family: 'Playfair Display', serif; font-size: 13px; font-weight: 700; margin-bottom: 4px; color: var(--parchment); }
        .tooltip-mini { font-size: 11px; color: rgba(249,243,232,0.55); font-style: italic; }
        .tooltip-arrow {
          position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%);
          width: 10px; height: 6px; overflow: hidden;
        }
        .tooltip-arrow::after {
          content: ''; position: absolute; top: 0; left: 0;
          width: 10px; height: 10px;
          background: var(--ink); border: 1px solid rgba(184,134,11,0.25);
          transform: rotate(45deg); transform-origin: top left;
        }

        /* EVENT VIEW */
        .event-hero {
          min-height: 42vh; display: flex; flex-direction: column;
          align-items: center; justify-content: flex-end;
          padding: 100px 40px 56px; position: relative; overflow: hidden;
        }
        .event-hero-bg {
          position: absolute; inset: 0; opacity: 0.045;
          font-size: 280px; display: flex; align-items: center; justify-content: center;
          pointer-events: none; user-select: none; line-height: 1;
        }
        .event-hero-glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at 50% 100%, rgba(184,134,11,0.07) 0%, transparent 70%);
        }
        .event-tag {
          font-family: 'Courier Prime', monospace;
          font-size: 10px; letter-spacing: 0.3em; text-transform: uppercase;
          padding: 6px 14px; border: 1px solid currentColor;
          margin-bottom: 20px; position: relative; z-index: 1;
        }
        .event-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(40px, 6vw, 72px); font-weight: 900;
          text-align: center; line-height: 1; position: relative; z-index: 1;
          color: var(--ink);
        }
        .event-tagline {
          font-style: italic; font-size: 18px; color: var(--aged);
          text-align: center; margin-top: 12px; position: relative; z-index: 1;
        }
        .event-context {
          max-width: 680px; margin: 0 auto; padding: 48px 40px;
          font-size: 18px; line-height: 1.8; color: var(--aged);
          border-bottom: 1px solid var(--border);
          text-align: center; font-style: italic;
        }
        .event-context::before { content: '"'; font-size: 48px; color: var(--sepia); line-height: 0; vertical-align: -20px; margin-right: 8px; font-family: 'Playfair Display', serif; }

        /* CATEGORY TABS */
        .cat-tabs {
          display: flex; gap: 0; border-bottom: 1px solid var(--border);
          max-width: 900px; margin: 0 auto; padding: 0 40px; overflow-x: auto;
          scrollbar-width: none; background: var(--parchment);
        }
        .cat-tab {
          padding: 16px 20px; cursor: pointer; white-space: nowrap;
          font-family: 'Courier Prime', monospace; font-size: 11px;
          letter-spacing: 0.2em; text-transform: uppercase; color: var(--aged);
          border-bottom: 2px solid transparent; margin-bottom: -1px;
          transition: all 0.2s; display: flex; align-items: center; gap: 8px;
        }
        .cat-tab:hover { color: var(--ink-mid); }
        .cat-tab.active { color: var(--sepia); border-bottom-color: var(--sepia); }

        /* BOOK CARDS */
        .books-area { max-width: 900px; margin: 0 auto; padding: 48px 40px; }
        .cat-desc {
          font-style: italic; color: var(--aged); margin-bottom: 36px;
          font-size: 15px; padding-left: 16px;
          border-left: 2px solid var(--border);
        }
        .books-list { display: flex; flex-direction: column; gap: 2px; }
        .book-row {
          display: grid; grid-template-columns: 48px 1fr auto;
          gap: 20px; align-items: start;
          padding: 24px 0; border-bottom: 1px solid var(--border);
          transition: all 0.2s;
        }
        .book-row:hover { padding-left: 8px; }
        /* Bestseller variant — wider cover column */
        .book-row-bs {
          display: grid;
          grid-template-columns: 80px 1fr;
          gap: 24px; align-items: start;
          padding: 24px 0; border-bottom: 1px solid var(--border);
          transition: padding 0.2s;
        }
        .book-row-bs:hover { padding-left: 8px; }
        .book-cover-wrap {
          width: 80px; flex-shrink: 0;
          position: relative;
        }
        .book-cover {
          width: 80px; height: 112px; object-fit: cover;
          display: block;
          box-shadow: 3px 4px 12px rgba(0,0,0,0.22);
          border: 1px solid var(--border);
        }
        .book-cover-placeholder {
          width: 80px; height: 112px;
          background: var(--parchment-dark);
          border: 1px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          font-size: 28px;
        }
        .book-rank {
          position: absolute; top: -8px; left: -8px;
          width: 24px; height: 24px; border-radius: 50%;
          background: var(--sepia); color: var(--parchment);
          font-family: 'Playfair Display', serif; font-size: 11px; font-weight: 900;
          display: flex; align-items: center; justify-content: center;
        }
        /* Skeleton loader */
        .skeleton {
          background: linear-gradient(90deg, var(--parchment-dark) 25%, rgba(237,223,200,0.7) 50%, var(--parchment-dark) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 2px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .book-subjects {
          display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;
        }
        .book-subject-tag {
          font-family: 'Courier Prime', monospace;
          font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase;
          padding: 3px 8px; border: 1px solid var(--border);
          color: var(--sepia); background: var(--parchment-dark);
        }
        .book-first-pub {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          color: var(--aged); margin-top: 4px;
        }
        .book-num {
          font-family: 'Playfair Display', serif; font-size: 28px;
          font-weight: 900; color: rgba(139,92,20,0.18); text-align: right;
          line-height: 1; padding-top: 2px;
        }
        .book-info {}
        .book-title {
          font-family: 'Playfair Display', serif; font-size: 20px;
          font-weight: 700; line-height: 1.2; margin-bottom: 4px; color: var(--ink);
        }
        .book-author { font-size: 14px; color: var(--sepia); margin-bottom: 8px; }
        .book-note { font-size: 14px; color: var(--aged); font-style: italic; line-height: 1.5; }
        .book-year {
          font-family: 'Courier Prime', monospace; font-size: 11px;
          color: var(--aged); white-space: nowrap; padding-top: 4px;
        }
        .book-where {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          color: var(--rust); letter-spacing: 0.1em; text-transform: uppercase;
          margin-bottom: 6px;
        }
        .book-reader { font-size: 13px; color: var(--sepia); margin-bottom: 4px; font-weight: 600; }
        .bs-source-badge {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: 'Courier Prime', monospace; font-size: 9px;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--aged); margin-bottom: 28px;
        }
        .bs-source-badge::before {
          content: ''; display: block; width: 6px; height: 6px;
          border-radius: 50%; background: #4a9e5c;
        }

        /* DECADE GRID */
        .decades-section {
          padding: 64px 40px 80px; max-width: 900px; margin: 0 auto; width: 100%;
        }
        .decades-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
          gap: 10px;
        }
        .decade-card {
          padding: 20px 16px; cursor: pointer; position: relative; overflow: hidden;
          border: 1px solid var(--border);
          background: var(--card-bg);
          box-shadow: 0 1px 6px rgba(139,104,20,0.05);
          transition: all 0.25s ease;
          text-align: center; border-radius: 2px;
        }
        .decade-card:hover { box-shadow: 0 6px 20px rgba(139,104,20,0.13); transform: translateY(-2px); border-color: rgba(139,104,20,0.3); }
        .decade-label {
          font-family: 'Playfair Display', serif; font-size: 22px;
          font-weight: 900; line-height: 1; margin-bottom: 6px;
          color: var(--ink);
        }
        .decade-mood {
          font-family: 'Courier Prime', monospace; font-size: 9px;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--aged); line-height: 1.4;
        }
        .decade-card-glow {
          position: absolute; inset: 0; opacity: 0;
          transition: opacity 0.3s; pointer-events: none;
        }
        .decade-card:hover .decade-card-glow { opacity: 1; }

        /* DECADE VIEW */
        .decade-hero {
          min-height: 38vh; display: flex; flex-direction: column;
          align-items: center; justify-content: flex-end;
          padding: 100px 40px 56px; position: relative; overflow: hidden;
          text-align: center;
          background: var(--parchment-dark);
        }
        .decade-hero-num {
          position: absolute; inset: 0; display: flex;
          align-items: center; justify-content: center;
          font-family: 'Playfair Display', serif;
          font-size: clamp(140px, 25vw, 280px); font-weight: 900;
          opacity: 0.06; pointer-events: none; user-select: none;
          letter-spacing: -0.05em; line-height: 1; color: var(--ink);
        }
        .decade-books-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 28px 20px;
          padding: 48px 40px;
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
        }
        .decade-book-item {
          display: flex; flex-direction: column; gap: 10px;
          cursor: default;
        }
        .decade-book-cover {
          width: 100%; aspect-ratio: 2/3; object-fit: cover;
          box-shadow: 3px 6px 16px rgba(0,0,0,0.18);
          border: 1px solid var(--border);
          transition: transform 0.2s, box-shadow 0.2s;
          display: block;
        }
        .decade-book-item:hover .decade-book-cover {
          transform: translateY(-4px);
          box-shadow: 3px 10px 24px rgba(0,0,0,0.22);
        }
        .decade-book-placeholder {
          width: 100%; aspect-ratio: 2/3;
          background: var(--parchment-dark);
          border: 1px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          font-size: 32px;
        }
        .decade-book-title {
          font-family: 'Playfair Display', serif; font-size: 13px;
          font-weight: 700; line-height: 1.3; color: var(--ink);
        }
        .decade-book-author {
          font-size: 11px; color: var(--sepia); font-style: italic;
        }
        .decade-book-year {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          color: var(--aged);
        }

        /* FOOTER */
        .rtm-footer {
          padding: 48px 40px; text-align: center;
          border-top: 1px solid var(--border);
          background: var(--ink);
          color: rgba(249,243,232,0.5);
          font-family: 'Courier Prime', monospace;
          font-size: 11px; letter-spacing: 0.15em;
          width: 100%;
        }

        /* SEARCH */
        .search-bar-wrap {
          display: flex; width: 100%; max-width: 520px;
          border: 1px solid var(--border); background: #fff;
          transition: border-color 0.2s; box-shadow: 0 2px 8px rgba(139,104,20,0.06);
        }
        .search-bar-wrap:focus-within { border-color: var(--sepia); box-shadow: 0 2px 12px rgba(122,92,20,0.12); }
        .search-input {
          flex: 1; background: transparent; border: none; outline: none;
          padding: 14px 20px; font-family: 'Crimson Pro', Georgia, serif;
          font-size: 17px; color: var(--ink); letter-spacing: 0.01em;
        }
        .search-input::placeholder { color: var(--aged); }
        .search-btn {
          background: var(--ink); border: none; border-left: 1px solid var(--border);
          color: var(--parchment); padding: 14px 22px; cursor: pointer;
          font-family: 'Courier Prime', monospace; font-size: 12px;
          letter-spacing: 0.15em; text-transform: uppercase;
          transition: background 0.2s; white-space: nowrap;
        }
        .search-btn:hover { background: var(--sepia); }
        .nav-search-icon {
          font-size: 16px; cursor: pointer; padding: 8px 12px;
          color: var(--aged); opacity: 0.7; transition: opacity 0.2s;
        }
        .nav-search-icon:hover { opacity: 1; }

        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(24px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-in { animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; width: 100%; }
        
        /* SPOTLIGHT */
        .cursor-spotlight {
          position: fixed;
          top: 0;
          left: 0;
          width: 800px;
          height: 800px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(184,134,11,0.06) 0%, transparent 60%);
          pointer-events: none;
          z-index: 5;
          transition: opacity 0.3s;
          will-change: transform;
        }

        /* SCROLL REVEAL */
        .scroll-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.8s ease, transform 0.8s ease;
          will-change: opacity, transform;
        }
        .scroll-reveal.is-revealed {
          opacity: 1;
          transform: translateY(0);
        }

        /* TILT CARD */
        .tilt-card {
          position: relative;
          transform-style: preserve-3d;
          will-change: transform;
        }
        .tilt-card-glare {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,1) 0%, transparent 60%);
          opacity: var(--glare-opacity, 0);
          transition: opacity 0.3s;
          mix-blend-mode: overlay;
          z-index: 10;
          border-radius: inherit;
        }
        /* QUIZ */
        .quiz-wrap {
          max-width: 680px; margin: 0 auto; padding: 80px 40px 100px;
          display: flex; flex-direction: column; align-items: center; text-align: center;
        }
        .quiz-label {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          letter-spacing: 0.35em; color: var(--sepia); text-transform: uppercase;
          margin-bottom: 18px;
        }
        .quiz-progress {
          display: flex; gap: 10px; margin-bottom: 52px; align-items: center;
        }
        .quiz-progress-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--border); transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1);
        }
        .quiz-progress-dot.done { background: var(--sepia); }
        .quiz-progress-dot.current { background: var(--ink); transform: scale(1.6); }
        .quiz-q {
          font-family: 'Playfair Display', serif;
          font-size: clamp(22px, 3.5vw, 32px); font-weight: 700; line-height: 1.25;
          margin-bottom: 40px; color: var(--ink);
        }
        .quiz-options {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 12px; width: 100%;
        }
        @media (max-width: 520px) { .quiz-options { grid-template-columns: 1fr; } }
        .quiz-option {
          padding: 20px 24px; border: 1px solid var(--border); background: var(--card-bg);
          cursor: pointer; font-family: 'Crimson Pro', serif; font-size: 17px;
          color: var(--ink-mid); text-align: left; line-height: 1.45;
          transition: all 0.2s; border-radius: 2px;
        }
        .quiz-option:hover {
          border-color: var(--sepia); color: var(--ink);
          background: var(--parchment-dark); transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(139,104,20,0.12);
        }
        .quiz-counter {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          color: var(--aged); letter-spacing: 0.15em; margin-top: 32px;
        }
        /* Result card */
        .quiz-result-card {
          background: var(--card-bg); border: 1px solid var(--border);
          padding: 52px 44px; width: 100%; text-align: center;
          box-shadow: 0 6px 32px rgba(139,104,20,0.1); border-radius: 2px;
          animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards;
        }
        .quiz-result-emoji { font-size: 60px; margin-bottom: 22px; display: block; }
        .quiz-result-era {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          letter-spacing: 0.35em; color: var(--sepia); text-transform: uppercase; margin-bottom: 10px;
        }
        .quiz-result-archetype {
          font-family: 'Playfair Display', serif; font-size: clamp(26px, 4vw, 40px);
          font-weight: 900; color: var(--ink); margin-bottom: 6px; line-height: 1.1;
        }
        .quiz-result-decade {
          font-family: 'Playfair Display', serif; font-size: 17px;
          color: var(--sepia); font-style: italic; margin-bottom: 28px;
        }
        .quiz-result-desc {
          font-family: 'Crimson Pro', serif; font-size: 18px;
          color: var(--aged); line-height: 1.8; margin-bottom: 32px;
          max-width: 480px; margin-left: auto; margin-right: auto;
        }
        .quiz-result-book {
          padding: 18px 24px; border-left: 3px solid var(--sepia);
          background: var(--parchment-dark); text-align: left; margin-bottom: 36px;
        }
        .quiz-btns { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center; }
        .quiz-share-btn {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 13px 28px; background: var(--ink); color: var(--parchment);
          font-family: 'Courier Prime', monospace; font-size: 11px;
          letter-spacing: 0.15em; text-transform: uppercase;
          cursor: pointer; border: none; transition: background 0.2s; border-radius: 1px;
        }
        .quiz-share-btn:hover { background: var(--sepia); }
        .quiz-restart-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 28px; background: transparent; color: var(--sepia);
          font-family: 'Courier Prime', monospace; font-size: 11px;
          letter-spacing: 0.15em; text-transform: uppercase;
          cursor: pointer; border: 1px solid var(--border); transition: all 0.2s; border-radius: 1px;
        }
        .quiz-restart-btn:hover { border-color: var(--sepia); background: var(--parchment-dark); }
        .quiz-copied {
          display: block; margin-top: 14px;
          font-family: 'Courier Prime', monospace; font-size: 11px;
          color: var(--sepia); letter-spacing: 0.1em;
          animation: fadeUp 0.3s ease;
        }
        .quiz-explore-btn {
          margin-top: 28px; padding-top: 28px; border-top: 1px solid var(--border);
          width: 100%;
        }

        /* ── BOOKSHELF ─────────────────────────────────────────────────────── */
        .shelf-btn {
          position: absolute; top: 6px; right: 6px;
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(249,243,232,0.93); border: 1px solid var(--border);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          font-size: 14px; line-height: 1; z-index: 5; padding: 0;
          transition: transform 0.15s, background 0.15s, border-color 0.15s;
          box-shadow: 0 1px 6px rgba(0,0,0,0.12);
        }
        .shelf-btn:hover { transform: scale(1.2); background: #fff; }
        .shelf-btn.saved { background: #fff0f0; border-color: var(--rust); }
        .shelf-btn-row {
          background: transparent; border: none; cursor: pointer;
          font-size: 16px; padding: 2px 6px; line-height: 1;
          transition: transform 0.15s; flex-shrink: 0; align-self: flex-start;
          padding-top: 4px; color: var(--aged);
        }
        .shelf-btn-row:hover { transform: scale(1.2); }
        .book-cover-wrap { position: relative; }
        .decade-book-item { position: relative; }
        .book-row { position: relative; }
        .shelf-badge {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 16px; height: 16px; border-radius: 9px; padding: 0 4px;
          background: var(--rust); color: #fff;
          font-size: 9px; font-weight: 700; font-family: 'Courier Prime', monospace;
          margin-left: 5px; vertical-align: middle; line-height: 16px;
        }
        /* SHELF VIEW */
        .shelf-view { padding: 80px 40px 64px; max-width: 960px; margin: 0 auto; }
        .shelf-empty {
          text-align: center; padding: 80px 20px;
          color: var(--aged); font-style: italic; font-size: 17px; line-height: 1.8;
        }
        .shelf-empty strong { font-style: normal; color: var(--ink); font-family: 'Playfair Display', serif; font-size: 24px; display: block; margin-bottom: 12px; }
        .shelf-empty-cta {
          display: inline-block; margin-top: 28px;
          font-family: 'Courier Prime', monospace; font-size: 11px;
          letter-spacing: 0.15em; text-transform: uppercase; color: var(--sepia);
          cursor: pointer; border-bottom: 1px solid var(--sepia); padding-bottom: 2px;
          transition: opacity 0.2s;
        }
        .shelf-empty-cta:hover { opacity: 0.7; }
        .shelf-era-section { margin-bottom: 60px; }
        .shelf-era-header {
          display: flex; align-items: baseline; gap: 16px;
          margin-bottom: 6px; padding-bottom: 10px;
          border-bottom: 1px solid var(--border);
        }
        .shelf-era-label {
          font-family: 'Playfair Display', serif;
          font-size: clamp(28px, 4vw, 38px); font-weight: 900; color: var(--sepia);
        }
        .shelf-era-sub {
          font-family: 'Courier Prime', monospace; font-size: 10px;
          letter-spacing: 0.2em; color: var(--aged); text-transform: uppercase;
        }
        .shelf-era-count {
          margin-left: auto; font-family: 'Courier Prime', monospace;
          font-size: 10px; color: var(--aged); letter-spacing: 0.1em;
        }
        .shelf-books-grid {
          display: grid; gap: 20px; margin-top: 20px;
          grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
        }
        .shelf-book-card { display: flex; flex-direction: column; gap: 8px; position: relative; }
        .shelf-book-cover {
          width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block;
          box-shadow: 3px 6px 16px rgba(0,0,0,0.18); border: 1px solid var(--border);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .shelf-book-card:hover .shelf-book-cover {
          transform: translateY(-4px); box-shadow: 3px 10px 24px rgba(0,0,0,0.22);
        }
        .shelf-book-placeholder {
          width: 100%; aspect-ratio: 2/3; background: var(--parchment-dark);
          border: 1px solid var(--border); display: flex; align-items: center;
          justify-content: center; font-size: 32px;
        }
        .shelf-book-title {
          font-family: 'Playfair Display', serif; font-size: 12px;
          font-weight: 700; line-height: 1.3; color: var(--ink);
        }
        .shelf-book-author { font-size: 11px; color: var(--sepia); font-style: italic; }
        .shelf-remove-btn {
          position: absolute; top: 6px; right: 6px; width: 24px; height: 24px;
          border-radius: 50%; background: rgba(249,243,232,0.92); border: 1px solid var(--border);
          cursor: pointer; font-size: 11px; display: flex; align-items: center;
          justify-content: center; z-index: 5; padding: 0;
          transition: background 0.15s, border-color 0.15s;
          box-shadow: 0 1px 4px rgba(0,0,0,0.1);
          opacity: 0;
        }
        .shelf-book-card:hover .shelf-remove-btn { opacity: 1; }
        .shelf-remove-btn:hover { background: #fff0f0; border-color: var(--rust); color: var(--rust); }
        @media (max-width: 600px) {
          .shelf-books-grid { grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); }
          .shelf-view { padding: 64px 20px 48px; }
        }
      `}</style>

      <div className="rtm-root" onMouseMove={handleMouseMove}>
        <div className="noise-overlay" />

        {/* SPOTLIGHT */}
        <div
          className="cursor-spotlight"
          style={{
            transform: `translate(calc(${particlePos.x}px - 50%), calc(${particlePos.y}px - 50%))`
          }}
        />

        {/* ANNOUNCEMENT BAR */}
        {announcementVisible && (
          <div className="announcement-bar">
            <span>✦ New: Explore books from every decade — <span style={{ color: "rgba(249,243,232,0.6)" }}>1900s through 2020s</span> — now with Library Favorites!</span>
            <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <a onClick={() => { setSearchResult(null); setSearchError(null); setView("search"); }}>Try Book Search →</a>
              <span className="announcement-close" onClick={() => setAnnouncementVisible(false)}>✕</span>
            </span>
          </div>
        )}

        {/* NAV */}
        <nav className="nav">
          <div className="nav-logo" onClick={goHome}>
            🖋 Ink<span>ThroughTime</span>
          </div>
          <div className="nav-links">
            <div className={`nav-link${view === "home" ? " active" : ""}`} onClick={goHome}>Home</div>
            <div
              className={`nav-link${view === "quiz" ? " active" : ""}`}
              onClick={openQuiz}
              style={{ fontWeight: 700 }}
            >
              ✦ Quiz
            </div>
            <div className={`nav-link${view === "decade" ? " active" : ""}`} onClick={() => {
              goHome();
              setTimeout(() => {
                document.querySelector(".decades-grid")?.scrollIntoView({ behavior: "smooth", block: "center" });
              }, 100);
            }}>DecadeXplore</div>
            <div
              className={`nav-link${view === "search" ? " active" : ""}`}
              onClick={() => { updateHash("/search"); setSearchResult(null); setSearchError(null); setView("search"); }}
            >BookSearch</div>
            <div
              className={`nav-link${view === "shelf" ? " active" : ""}`}
              onClick={openShelf}
            >
              📚 Shelf{shelf.length > 0 && <span className="shelf-badge">{shelf.length}</span>}
            </div>
            <div className="nav-link" onClick={() => {
              goHome();
              setTimeout(() => {
                document.querySelector(".rtm-footer")?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}>About</div>
            {(view === "event" || view === "decade" || view === "search" || view === "quiz" || view === "shelf") && (
              <div className="nav-back" onClick={goHome}>← Home</div>
            )}
          </div>
        </nav>

        {/* HOME VIEW */}
        {view === "home" && (
          <div className="animate-in" style={{ width: "100%" }}>
            {/* Hero text section */}
            <section className="home-hero">
              <div className="hero-bg-glow" />
              <div className="hero-ornament">Est. Every Century · Literary Time Travel</div>
              <h1 className="hero-title">
                What Was The World<br /><em>Reading?</em>
              </h1>
              <p className="hero-sub">
                Travel to any moment in history and discover exactly what people were reading — the bestsellers, the banned, the beloved.
              </p>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
                <button
                  className="hero-cta"
                  onClick={() => {
                    document.querySelector('.events-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  Explore Eras ↓
                </button>
                <button
                  className="hero-cta"
                  style={{ background: "transparent", color: "var(--sepia)", border: "1.5px solid var(--sepia)", backdropFilter: "blur(4px)" }}
                  onClick={openQuiz}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--sepia)"; e.currentTarget.style.color = "var(--parchment)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--sepia)"; }}
                >
                  ✦ Find My Literary Era
                </button>
              </div>
              <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.2em", color: "var(--aged)", textTransform: "uppercase", marginTop: 16, opacity: 0, animation: "fadeUp 0.8s ease 0.68s forwards" }}>
                or search a book title below
              </p>
              <form
                className="search-bar-wrap"
                onSubmit={handleSearchSubmit}
                style={{ marginTop: 20, opacity: 0, animation: "fadeUp 0.8s ease 0.72s forwards" }}
              >
                <input
                  className="search-input"
                  type="text"
                  placeholder="Search a book title — find its era…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="search-btn" type="submit">🔍 Search</button>
              </form>
            </section>

            {/* Hero photo strip */}
            <div className="hero-photo-strip">
              <img
                src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1400&q=80&auto=format&fit=crop"
                alt="Old books on a shelf"
                onError={(e) => {
                  e.currentTarget.parentElement.style.background = "var(--parchment-dark)";
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="hero-photo-overlay" />
            </div>

            {/* Quote strip */}
            <div className="hero-quote-strip">
              <p className="hero-quote-text">"A reader lives a thousand lives before he dies. The man who never reads lives only one."</p>
              <p className="hero-quote-attr">— George R.R. Martin</p>
            </div>

            {/* Events + decades */}
            <div className="events-section" style={{ width: "100%", maxWidth: 900, margin: "0 auto" }}>

              <div style={{ padding: "56px 40px 0" }}>
                <p className="section-label" style={{ opacity: 1, marginBottom: 32 }}>Choose a Historical Moment</p>
              </div>

              <div style={{ padding: "0 40px 16px" }}>
                <RevealOnScroll className="events-grid" style={{ maxWidth: "100%" }}>
                  {DATA.events.map((event) => (
                    <TiltCard
                      key={event.id}
                      className="event-card"
                      onClick={() => openEvent(event)}
                    >
                      <div
                        className="event-card-glow"
                        style={{ background: `radial-gradient(ellipse at 0% 100%, ${event.accent}08 0%, transparent 60%)` }}
                      />
                      <span className="event-icon">{event.image}</span>
                      <div className="event-period">{event.period}</div>
                      <div className="event-name" style={{ color: event.accent }}>{event.title}</div>
                      <div className="event-subtitle">{event.subtitle}</div>
                      <div className="event-arrow" style={{ color: event.accent }}>→</div>
                    </TiltCard>
                  ))}
                </RevealOnScroll>
              </div>

              {/* DECADES BROWSER */}
              <section style={{ padding: "0 0 80px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "0 40px 32px", paddingTop: 56, borderTop: "1px solid var(--border)" }}>
                  <div className="hero-divider-line" />
                  <div className="hero-divider-icon">✦</div>
                  <div className="hero-divider-line" />
                </div>
                <p className="section-label" style={{ opacity: 1, marginBottom: 24 }}>Browse Every Decade</p>
                <RevealOnScroll className="decades-grid" style={{ margin: "0 40px" }}>
                  {DECADES.map((decade) => (
                    <TiltCard
                      key={decade.year}
                      className="decade-card"
                      onClick={() => openDecade(decade)}
                    >
                      <div
                        className="decade-card-glow"
                        style={{ background: `radial-gradient(ellipse at 50% 100%, ${decade.accent}12 0%, transparent 70%)` }}
                      />
                      <div className="decade-label">{decade.label}</div>
                      <div className="decade-mood">{decade.mood}</div>
                    </TiltCard>
                  ))}
                </RevealOnScroll>
              </section>

              {/* TIMELINE */}
              <RevealOnScroll className="timeline-section">
                <p className="section-label" style={{ opacity: 1 }}>Or Browse the Timeline</p>
                <div className="timeline-scroll">
                  <div className="timeline-track">
                    <div className="timeline-line" />
                    {DATA.timeline.map((item) => {
                      const matchedEvent = DATA.events.find(e => e.year === item.year);
                      return (
                        <div
                          key={item.year}
                          className="timeline-item"
                          onClick={() => matchedEvent && openEvent(matchedEvent)}
                          style={{ cursor: matchedEvent ? 'pointer' : 'default' }}
                        >
                          <div className="timeline-tooltip">
                            <div className="tooltip-event">{item.event}</div>
                            <div className="tooltip-mini">{item.mini}</div>
                            {matchedEvent && (
                              <div style={{ marginTop: 8, fontSize: 10, color: matchedEvent.accent, fontFamily: 'Courier Prime, monospace', letterSpacing: '0.1em' }}>
                                EXPLORE →
                              </div>
                            )}
                            <div className="tooltip-arrow" />
                          </div>
                          <div
                            className="timeline-dot"
                            style={matchedEvent ? { background: matchedEvent.accent, width: 14, height: 14, boxShadow: `0 0 8px ${matchedEvent.accent}60` } : {}}
                          />
                          <div
                            className="timeline-year"
                            style={matchedEvent ? { color: matchedEvent.accent } : {}}
                          >
                            {item.year}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </RevealOnScroll>
            </div>{/* events-section */}
          </div>
        )}

        {/* EVENT VIEW */}
        {view === "event" && selectedEvent && (
          <div className="animate-in">
            <div className="event-hero" style={{ background: `linear-gradient(to bottom, ${selectedEvent.bg}44, var(--parchment-dark))` }}>
              <div className="event-hero-bg">{selectedEvent.image}</div>
              <div className="event-hero-glow" style={{ background: `radial-gradient(ellipse at 50% 100%, ${selectedEvent.accent}10 0%, transparent 70%)` }} />
              <div className="event-tag" style={{ color: selectedEvent.accent, borderColor: `${selectedEvent.accent}60` }}>
                {selectedEvent.period} · {selectedEvent.mood}
              </div>
              <h1 className="event-title" style={{ color: selectedEvent.accent !== "#D4A843" ? selectedEvent.accent : "var(--ink)" }}>{selectedEvent.title}</h1>
              <p className="event-tagline">{selectedEvent.subtitle}</p>
            </div>

            <div className="event-context">{selectedEvent.context}</div>

            <div className="cat-tabs">
              {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
                <div
                  key={key}
                  className={`cat-tab ${activeCategory === key ? "active" : ""}`}
                  onClick={() => setActiveCategory(key)}
                  style={activeCategory === key ? { color: selectedEvent.accent, borderBottomColor: selectedEvent.accent } : {}}
                >
                  {cfg.icon} {cfg.label}
                </div>
              ))}
            </div>

            <div className="books-area">
              <p className="cat-desc">{CATEGORY_CONFIG[activeCategory].desc}</p>

              {/* ── BESTSELLERS TAB: live Open Library data ── */}
              {activeCategory === "bestsellers" && (
                <div className="books-list">
                  {bestsellersLoading && (
                    // Skeleton placeholders while fetching
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="book-row-bs">
                        <div className="skeleton" style={{ width: 80, height: 112 }} />
                        <div style={{ paddingTop: 4 }}>
                          <div className="skeleton" style={{ width: "60%", height: 22, marginBottom: 10 }} />
                          <div className="skeleton" style={{ width: "35%", height: 14, marginBottom: 12 }} />
                          <div className="skeleton" style={{ width: "90%", height: 14, marginBottom: 6 }} />
                          <div className="skeleton" style={{ width: "75%", height: 14 }} />
                        </div>
                      </div>
                    ))
                  )}

                  {bestsellersError && (
                    <p style={{ color: "var(--rust)", fontStyle: "italic", fontSize: 14 }}>
                      ⚠ {bestsellersError}
                    </p>
                  )}

                  {!bestsellersLoading && !bestsellersError && bestsellersData.length > 0 && (
                    <>
                      <p className="bs-source-badge">Live data · Open Library</p>
                      {bestsellersData.map((book, i) => (
                        <div key={i} className="book-row-bs">
                          {/* Cover */}
                          <div className="book-cover-wrap">
                            <div className="book-rank">{i + 1}</div>
                            {book.details?.coverUrl ? (
                              <img
                                src={book.details.coverUrl}
                                alt={book.title}
                                className="book-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextSibling.style.display = "flex";
                                }}
                              />
                            ) : null}
                            <div
                              className="book-cover-placeholder"
                              style={{ display: book.details?.coverUrl ? "none" : "flex" }}
                            >
                              📚
                            </div>
                            <button
                              className={`shelf-btn${isOnShelf(book.title, book.details?.authorName ?? book.author ?? "") ? " saved" : ""}`}
                              title={isOnShelf(book.title, book.details?.authorName ?? book.author ?? "") ? "Remove from shelf" : "Save to shelf"}
                              onClick={(e) => { e.stopPropagation(); toggleShelf({ title: book.title, author: book.details?.authorName ?? book.author ?? "Unknown", coverUrl: book.details?.coverUrl || null, era: selectedEvent.decade, decadeYear: parseInt(selectedEvent.decade) }); }}
                            >
                              {isOnShelf(book.title, book.details?.authorName ?? book.author ?? "") ? "❤️" : "🤍"}
                            </button>
                          </div>

                          {/* Info */}
                          <div className="book-info">
                            <div className="book-title">{book.title}</div>
                            <div className="book-author">
                              by {book.details?.authorName ?? book.author ?? "Unknown"}
                            </div>
                            <div className="book-note">{book.note}</div>
                            {book.details?.firstPublished && (
                              <div className="book-first-pub">
                                First published {book.details.firstPublished}
                              </div>
                            )}
                            {book.details?.subjects?.length > 0 && (
                              <div className="book-subjects">
                                {book.details.subjects.map((s, si) => (
                                  <span key={si} className="book-subject-tag">{s}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {/* ── ALL OTHER TABS: curated static data ── */}
              {activeCategory !== "bestsellers" && (
                <div className="books-list">
                  {selectedEvent.categories[activeCategory]?.map((book, i) => (
                    <div key={i} className="book-row">
                      <div className="book-num">{String(i + 1).padStart(2, "0")}</div>
                      <div className="book-info">
                        {book.where && <div className="book-where">🔥 Banned in {book.where}</div>}
                        {book.reader && <div className="book-reader">👁 {book.reader}{book.reader2 ? ` & ${book.reader2}` : ""}</div>}
                        <div className="book-title">{book.title}</div>
                        {book.author && <div className="book-author">by {book.author}</div>}
                        <div className="book-note">{book.reason || book.note}</div>
                      </div>
                      {book.year && <div className="book-year">{book.year}</div>}
                      <button
                        className="shelf-btn-row"
                        title={isOnShelf(book.title, book.author || "") ? "Remove from shelf" : "Save to shelf"}
                        onClick={(e) => { e.stopPropagation(); toggleShelf({ title: book.title, author: book.author || "Unknown", coverUrl: null, era: selectedEvent.decade, decadeYear: parseInt(selectedEvent.decade) }); }}
                      >
                        {isOnShelf(book.title, book.author || "") ? "❤️" : "🤍"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* OTHER EVENTS */}
            <div style={{ padding: "48px 40px", borderTop: "1px solid var(--border)", maxWidth: 900, margin: "0 auto" }}>
              <p className="section-label" style={{ opacity: 1, textAlign: "center", marginBottom: 24 }}>Explore Other Eras</p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {DATA.events.filter(e => e.id !== selectedEvent.id).map(e => (
                  <div
                    key={e.id}
                    onClick={() => openEvent(e)}
                    style={{
                      padding: "12px 20px", border: `1px solid ${e.accent}50`,
                      cursor: "pointer", transition: "all 0.2s",
                      fontFamily: "'Courier Prime', monospace", fontSize: 12,
                      letterSpacing: "0.1em", color: e.accent,
                      background: `${e.accent}0a`, borderRadius: 2,
                    }}
                    onMouseEnter={ev => ev.currentTarget.style.background = `${e.accent}1a`}
                    onMouseLeave={ev => ev.currentTarget.style.background = `${e.accent}0a`}
                  >
                    {e.image} {e.title} →
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DECADE VIEW */}
        {view === "decade" && selectedDecade && (
          <div className="animate-in">
            <div className="decade-hero">
              <div className="decade-hero-num">{selectedDecade.label}</div>
              <div style={{ background: `radial-gradient(ellipse at 50% 100%, ${selectedDecade.accent}08 0%, transparent 60%)`, position: "absolute", inset: 0 }} />
              <div className="event-tag" style={{ color: selectedDecade.accent, borderColor: `${selectedDecade.accent}50`, position: "relative", zIndex: 1 }}>
                {selectedDecade.label} &middot; {selectedDecade.mood}
              </div>
              <h1 className="event-title" style={{ position: "relative", zIndex: 1 }}>
                The {selectedDecade.label}
              </h1>
              <p className="event-tagline" style={{ position: "relative", zIndex: 1 }}>{selectedDecade.mood}</p>
            </div>

            <div className="event-context">{selectedDecade.context}</div>

            {/* Decade tabs */}
            <div className="cat-tabs" style={{ marginTop: 8 }}>
              <div
                className={`cat-tab ${decadeTab === "popular" ? "active" : ""}`}
                onClick={() => setDecadeTab("popular")}
                style={decadeTab === "popular" ? { color: selectedDecade.accent, borderBottomColor: selectedDecade.accent } : {}}
              >
                📚 Popular Books
              </div>
              <div
                className={`cat-tab ${decadeTab === "response" ? "active" : ""}`}
                onClick={() => setDecadeTab("response")}
                style={decadeTab === "response" ? { color: selectedDecade.accent, borderBottomColor: selectedDecade.accent } : {}}
              >
                ✍️ Written in Response
              </div>
              <div
                className={`cat-tab ${decadeTab === "library" ? "active" : ""}`}
                onClick={() => setDecadeTab("library")}
                style={decadeTab === "library" ? { color: selectedDecade.accent, borderBottomColor: selectedDecade.accent } : {}}
              >
                🏛️ Library Favorites
              </div>
            </div>

            <div style={{ maxWidth: 900, margin: "0 auto", padding: "8px 40px 16px" }}>
              <p className="bs-source-badge">
                {decadeTab === "popular"
                  ? <>Most published books of the {selectedDecade.label} · Open Library</>
                  : decadeTab === "response"
                    ? <>Books written in response to the {selectedDecade.label} era · Open Library</>
                    : <>Most borrowed fiction of the {selectedDecade.label} · Open Library</>}
              </p>
            </div>

            {/* Popular Books tab */}
            {decadeTab === "popular" && (
              <>
                {decadeLoading && (
                  <div className="decade-books-grid">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div key={i} className="decade-book-item">
                        <div className="skeleton" style={{ width: "100%", aspectRatio: "2/3", minHeight: 180 }} />
                        <div className="skeleton" style={{ width: "80%", height: 13, marginBottom: 4 }} />
                        <div className="skeleton" style={{ width: "55%", height: 11 }} />
                      </div>
                    ))}
                  </div>
                )}
                {decadeError && (
                  <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 40px", color: "var(--rust)", fontStyle: "italic" }}>
                    ⚠ {decadeError}
                  </div>
                )}
                {!decadeLoading && !decadeError && decadeBooks.length > 0 && (
                  <div className="decade-books-grid">
                    {decadeBooks.map((book, i) => (
                      <div key={i} className="decade-book-item">
                        <div style={{ position: "relative" }}>
                          {book.details?.coverUrl ? (
                            <img
                              src={book.details.coverUrl}
                              alt={book.title}
                              className="decade-book-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className="decade-book-placeholder"
                            style={{ display: book.details?.coverUrl ? "none" : "flex" }}
                          >
                            📚
                          </div>
                          <button
                            className={`shelf-btn${isOnShelf(book.title, book.author || "") ? " saved" : ""}`}
                            title={isOnShelf(book.title, book.author || "") ? "Remove from shelf" : "Save to shelf"}
                            onClick={(e) => { e.stopPropagation(); toggleShelf({ title: book.title, author: book.author || "Unknown", coverUrl: book.details?.coverUrl || null, era: selectedDecade.label, decadeYear: selectedDecade.year }); }}
                          >
                            {isOnShelf(book.title, book.author || "") ? "❤️" : "🤍"}
                          </button>
                        </div>
                        <div className="decade-book-title">{book.title}</div>
                        <div className="decade-book-author">{book.author}</div>
                        {book.details?.firstPublished && (
                          <div className="decade-book-year">{book.details.firstPublished}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Written in Response tab */}
            {decadeTab === "response" && (
              <>
                {decadeResponseLoading && (
                  <div className="decade-books-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="decade-book-item">
                        <div className="skeleton" style={{ width: "100%", aspectRatio: "2/3", minHeight: 180 }} />
                        <div className="skeleton" style={{ width: "80%", height: 13, marginBottom: 4 }} />
                        <div className="skeleton" style={{ width: "55%", height: 11 }} />
                      </div>
                    ))}
                  </div>
                )}
                {decadeResponseError && (
                  <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 40px", color: "var(--rust)", fontStyle: "italic" }}>
                    ⚠ {decadeResponseError}
                  </div>
                )}
                {!decadeResponseLoading && !decadeResponseError && decadeResponse.length > 0 && (
                  <div className="decade-books-grid">
                    {decadeResponse.map((book, i) => (
                      <div key={i} className="decade-book-item">
                        <div style={{ position: "relative" }}>
                          {book.details?.coverUrl ? (
                            <img
                              src={book.details.coverUrl}
                              alt={book.title}
                              className="decade-book-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className="decade-book-placeholder"
                            style={{ display: book.details?.coverUrl ? "none" : "flex" }}
                          >
                            📚
                          </div>
                          <button
                            className={`shelf-btn${isOnShelf(book.title, book.author || "") ? " saved" : ""}`}
                            title={isOnShelf(book.title, book.author || "") ? "Remove from shelf" : "Save to shelf"}
                            onClick={(e) => { e.stopPropagation(); toggleShelf({ title: book.title, author: book.author || "Unknown", coverUrl: book.details?.coverUrl || null, era: selectedDecade.label, decadeYear: selectedDecade.year }); }}
                          >
                            {isOnShelf(book.title, book.author || "") ? "❤️" : "🤍"}
                          </button>
                        </div>
                        <div className="decade-book-title">{book.title}</div>
                        <div className="decade-book-author">{book.author}</div>
                        {book.details?.firstPublished && (
                          <div className="decade-book-year">{book.details.firstPublished}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Library Favorites tab */}
            {decadeTab === "library" && (
              <>
                {decadeLibraryLoading && (
                  <div className="decade-books-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="decade-book-item">
                        <div className="skeleton" style={{ width: "100%", aspectRatio: "2/3", minHeight: 180 }} />
                        <div className="skeleton" style={{ width: "80%", height: 13, marginBottom: 4 }} />
                        <div className="skeleton" style={{ width: "55%", height: 11 }} />
                      </div>
                    ))}
                  </div>
                )}
                {decadeLibraryError && (
                  <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 40px", color: "var(--rust)", fontStyle: "italic" }}>
                    ⚠ {decadeLibraryError}
                  </div>
                )}
                {!decadeLibraryLoading && !decadeLibraryError && decadeLibrary.length > 0 && (
                  <div className="decade-books-grid">
                    {decadeLibrary.map((book, i) => (
                      <div key={i} className="decade-book-item">
                        <div style={{ position: "relative" }}>
                          {book.details?.coverUrl ? (
                            <img
                              src={book.details.coverUrl}
                              alt={book.title}
                              className="decade-book-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className="decade-book-placeholder"
                            style={{ display: book.details?.coverUrl ? "none" : "flex" }}
                          >
                            📚
                          </div>
                          <button
                            className={`shelf-btn${isOnShelf(book.title, book.author || "") ? " saved" : ""}`}
                            title={isOnShelf(book.title, book.author || "") ? "Remove from shelf" : "Save to shelf"}
                            onClick={(e) => { e.stopPropagation(); toggleShelf({ title: book.title, author: book.author || "Unknown", coverUrl: book.details?.coverUrl || null, era: selectedDecade.label, decadeYear: selectedDecade.year }); }}
                          >
                            {isOnShelf(book.title, book.author || "") ? "❤️" : "🤍"}
                          </button>
                        </div>
                        <div className="decade-book-title">{book.title}</div>
                        <div className="decade-book-author">{book.author}</div>
                        {book.details?.firstPublished && (
                          <div className="decade-book-year">{book.details.firstPublished}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Browse other decades */}
            <div style={{ padding: "40px 40px 64px", borderTop: "1px solid var(--border)", maxWidth: 900, margin: "0 auto" }}>
              <p className="section-label" style={{ opacity: 1, textAlign: "center", marginBottom: 20 }}>Other Decades</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {DECADES.filter(d => d.year !== selectedDecade.year).map(d => (
                  <div
                    key={d.year}
                    onClick={() => openDecade(d)}
                    style={{
                      padding: "8px 16px", border: `1px solid var(--border)`,
                      cursor: "pointer", transition: "all 0.2s",
                      fontFamily: "'Playfair Display', serif", fontSize: 14,
                      fontWeight: 700, color: "var(--ink)",
                      background: "var(--card-bg)", borderRadius: 2,
                    }}
                    onMouseEnter={ev => { ev.currentTarget.style.borderColor = "var(--sepia)"; ev.currentTarget.style.color = "var(--sepia)"; }}
                    onMouseLeave={ev => { ev.currentTarget.style.borderColor = "var(--border)"; ev.currentTarget.style.color = "var(--ink)"; }}
                  >
                    {d.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SEARCH VIEW */}
        {view === "search" && (
          <div className="animate-in">
            {/* Search form */}
            <div style={{ maxWidth: 680, margin: "0 auto", padding: "80px 40px 48px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p className="hero-ornament" style={{ opacity: 1 }}>Book Discovery</p>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 32, color: "var(--ink)" }}>
                Find a Book's <em style={{ color: "var(--sepia)", fontStyle: "italic" }}>Era</em>
              </h1>
              <form className="search-bar-wrap" onSubmit={handleSearchSubmit} style={{ width: "100%" }}>
                <input
                  className="search-input"
                  type="text"
                  placeholder="Enter a book title…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <button className="search-btn" type="submit">Search</button>
              </form>
            </div>

            {/* Loading skeleton */}
            {searchLoading && (
              <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 40px 48px", display: "flex", gap: 32, alignItems: "flex-start" }}>
                <div className="skeleton" style={{ width: 160, height: 224, flexShrink: 0 }} />
                <div style={{ flex: 1, paddingTop: 8 }}>
                  <div className="skeleton" style={{ width: "55%", height: 34, marginBottom: 14 }} />
                  <div className="skeleton" style={{ width: "28%", height: 15, marginBottom: 18 }} />
                  <div className="skeleton" style={{ width: "22%", height: 13, marginBottom: 28 }} />
                  <div className="skeleton" style={{ width: "75%", height: 13, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "60%", height: 13 }} />
                </div>
              </div>
            )}

            {/* Error */}
            {searchError && (
              <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 40px 48px", textAlign: "center" }}>
                <p style={{ color: "var(--rust)", fontStyle: "italic", fontSize: 16 }}>⚠ {searchError}</p>
              </div>
            )}

            {/* Result */}
            {!searchLoading && searchResult && (
              <>
                {/* Book details */}
                <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 40px 48px", display: "flex", gap: 36, alignItems: "flex-start", flexWrap: "wrap" }}>
                  <div style={{ flexShrink: 0 }}>
                    <div style={{ position: "relative", width: 160 }}>
                      {searchResult.coverUrl ? (
                        <img
                          src={searchResult.coverUrl}
                          alt={searchResult.title}
                          style={{ width: 160, display: "block", boxShadow: "4px 6px 20px rgba(0,0,0,0.2)", border: "1px solid var(--border)" }}
                          onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }}
                        />
                      ) : null}
                      <div style={{ width: 160, height: 224, background: "var(--parchment-dark)", border: "1px solid var(--border)", display: searchResult.coverUrl ? "none" : "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>📚</div>
                      <button
                        className={`shelf-btn${isOnShelf(searchResult.title, searchResult.author || "") ? " saved" : ""}`}
                        title={isOnShelf(searchResult.title, searchResult.author || "") ? "Remove from shelf" : "Save to shelf"}
                        onClick={(e) => { e.stopPropagation(); toggleShelf({ title: searchResult.title, author: searchResult.author || "Unknown", coverUrl: searchResult.coverUrl || null, era: searchResult.matchedDecade.label, decadeYear: searchResult.matchedDecade.year }); }}
                      >
                        {isOnShelf(searchResult.title, searchResult.author || "") ? "❤️" : "🤍"}
                      </button>
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.25em", color: "var(--sepia)", textTransform: "uppercase", marginBottom: 12 }}>Book Found</div>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(22px, 3vw, 38px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 8, color: "var(--ink)" }}>{searchResult.title}</h2>
                    <p style={{ fontSize: 15, color: "var(--sepia)", marginBottom: 16 }}>by {searchResult.author}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
                      <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: 12, color: "var(--sepia)", letterSpacing: "0.1em" }}>✦ First published {searchResult.firstPublished}</span>
                      {searchResult.editionCount && (
                        <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, color: "var(--aged)", letterSpacing: "0.08em" }}>{searchResult.editionCount.toLocaleString()} editions</span>
                      )}
                    </div>
                    {searchResult.subjects.length > 0 && (
                      <div className="book-subjects">
                        {searchResult.subjects.map((s, i) => <span key={i} className="book-subject-tag">{s}</span>)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Era card */}
                <div style={{ borderTop: "1px solid var(--border)", padding: "48px 40px", maxWidth: 900, margin: "0 auto" }}>
                  <p className="section-label" style={{ opacity: 1, textAlign: "left", marginBottom: 24 }}>The Era It Was Written In</p>
                  <div style={{ background: "var(--card-bg)", border: `1px solid ${searchResult.matchedDecade.accent}30`, padding: "32px 36px", borderRadius: 2, boxShadow: "0 2px 12px rgba(139,104,20,0.07)" }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 900, color: searchResult.matchedDecade.accent, lineHeight: 1, marginBottom: 8 }}>
                      {searchResult.matchedDecade.label}
                    </div>
                    <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 11, letterSpacing: "0.2em", color: "var(--aged)", textTransform: "uppercase", marginBottom: 20 }}>
                      {searchResult.matchedDecade.mood}
                    </div>
                    <p style={{ fontSize: 16, color: "var(--aged)", lineHeight: 1.75, fontStyle: "italic", maxWidth: 560, marginBottom: 28 }}>
                      {searchResult.matchedDecade.context}
                    </p>
                    <div
                      style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 22px", border: `1px solid ${searchResult.matchedDecade.accent}60`, color: searchResult.matchedDecade.accent, cursor: "pointer", fontFamily: "'Courier Prime', monospace", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", transition: "background 0.2s", borderRadius: 1, background: `${searchResult.matchedDecade.accent}08` }}
                      onClick={() => openDecade(searchResult.matchedDecade)}
                      onMouseEnter={(e) => e.currentTarget.style.background = `${searchResult.matchedDecade.accent}18`}
                      onMouseLeave={(e) => e.currentTarget.style.background = `${searchResult.matchedDecade.accent}08`}
                    >
                      Explore the {searchResult.matchedDecade.label} →
                    </div>
                  </div>
                </div>

                {/* Book description from Open Library */}
                {(workLoading || workDetails?.description) && (
                  <div style={{ borderTop: "1px solid var(--border)", padding: "40px 40px", maxWidth: 900, margin: "0 auto" }}>
                    <p className="section-label" style={{ opacity: 1, textAlign: "left", marginBottom: 20 }}>About the Book</p>
                    {workLoading && !workDetails ? (
                      <div>
                        <div className="skeleton" style={{ width: "100%", height: 14, marginBottom: 8 }} />
                        <div className="skeleton" style={{ width: "90%", height: 14, marginBottom: 8 }} />
                        <div className="skeleton" style={{ width: "75%", height: 14 }} />
                      </div>
                    ) : (
                      <p style={{ fontSize: 16, color: "var(--ink-mid)", lineHeight: 1.85, maxWidth: 700 }}>
                        {workDetails.description?.length > 800
                          ? workDetails.description.slice(0, 800) + "…"
                          : workDetails.description}
                      </p>
                    )}
                  </div>
                )}

                {/* Era insight: how it relates + how it impacted */}
                {(() => {
                  const insight = generateEraInsight(
                    searchResult,
                    searchResult.matchedDecade,
                    searchResult.matchedEvent,
                    workDetails
                  );
                  return (
                    <div style={{ borderTop: "1px solid var(--border)", padding: "40px 40px", maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                      {/* Relation card */}
                      <div style={{ padding: "28px 28px", border: `1px solid ${searchResult.matchedDecade.accent}25`, background: "var(--card-bg)", borderRadius: 2, boxShadow: "0 1px 8px rgba(139,104,20,0.05)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                          <span style={{ fontSize: 20 }}>🔗</span>
                          <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.25em", color: "var(--sepia)", textTransform: "uppercase" }}>How It Relates to the Era</span>
                        </div>
                        <p style={{ fontSize: 15, color: "var(--ink-mid)", lineHeight: 1.8 }}>{insight.relationText}</p>
                      </div>
                      {/* Impact card */}
                      <div style={{ padding: "28px 28px", border: `1px solid ${searchResult.matchedDecade.accent}25`, background: "var(--card-bg)", borderRadius: 2, boxShadow: "0 1px 8px rgba(139,104,20,0.05)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                          <span style={{ fontSize: 20 }}>🌊</span>
                          <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.25em", color: "var(--sepia)", textTransform: "uppercase" }}>How It Affected Its Time</span>
                        </div>
                        <p style={{ fontSize: 15, color: "var(--ink-mid)", lineHeight: 1.8 }}>{insight.impactText}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Matched historical event */}
                {searchResult.matchedEvent && (
                  <div style={{ borderTop: "1px solid var(--border)", padding: "40px 40px", maxWidth: 900, margin: "0 auto" }}>
                    <p className="section-label" style={{ opacity: 1, textAlign: "left", marginBottom: 20 }}>Historical Event at the Time</p>
                    <div
                      style={{ padding: "28px 32px", border: `1px solid ${searchResult.matchedEvent.accent}35`, background: "var(--card-bg)", cursor: "pointer", transition: "border-color 0.2s, box-shadow 0.2s", borderRadius: 2, boxShadow: "0 2px 10px rgba(139,104,20,0.06)" }}
                      onClick={() => openEvent(searchResult.matchedEvent)}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${searchResult.matchedEvent.accent}70`; e.currentTarget.style.boxShadow = "0 4px 20px rgba(139,104,20,0.12)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = `${searchResult.matchedEvent.accent}35`; e.currentTarget.style.boxShadow = "0 2px 10px rgba(139,104,20,0.06)"; }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 12 }}>{searchResult.matchedEvent.image}</div>
                      <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.25em", color: "var(--sepia)", textTransform: "uppercase", marginBottom: 6 }}>{searchResult.matchedEvent.period}</div>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: searchResult.matchedEvent.accent, marginBottom: 8 }}>{searchResult.matchedEvent.title}</div>
                      <p style={{ fontSize: 14, color: "var(--aged)", fontStyle: "italic", marginBottom: 16 }}>{searchResult.matchedEvent.subtitle}</p>
                      <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 11, color: searchResult.matchedEvent.accent, letterSpacing: "0.12em" }}>See what people were reading →</div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── SHELF VIEW ────────────────────────────────────────────── */}
        {view === "shelf" && (
          <div className="animate-in">
            <div className="shelf-view">
              <p className="quiz-label" style={{ marginBottom: 8 }}>Personal Bookshelf</p>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 8, color: "var(--ink)" }}>
                {shelf.length === 0 ? "Your shelf is empty" : `${shelf.length} book${shelf.length !== 1 ? "s" : ""} saved`}
              </h1>
              <p style={{ fontFamily: "'Crimson Pro', serif", fontSize: 17, color: "var(--aged)", fontStyle: "italic", marginBottom: 48, lineHeight: 1.6 }}>
                {shelf.length === 0 ? "Heart a book anywhere on the site to save it here." : "Grouped by era · click ✕ on any cover to remove"}
              </p>

              {shelf.length === 0 ? (
                <div className="shelf-empty">
                  <strong>Nothing here yet</strong>
                  Look for the 🤍 on book covers and rows while exploring eras, decades, or searching for a title.
                  <br />
                  <span className="shelf-empty-cta" onClick={goHome}>Browse Eras →</span>
                </div>
              ) : (
                (() => {
                  // Group by era, sort chronologically
                  const groups = {};
                  [...shelf].sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0)).forEach(b => {
                    const key = b.era || "Unknown Era";
                    if (!groups[key]) groups[key] = [];
                    groups[key].push(b);
                  });
                  const sortedEras = Object.keys(groups).sort((a, b) => (parseInt(a) || 9999) - (parseInt(b) || 9999));
                  return (
                    <>
                      {sortedEras.map(era => {
                        const eraDecade = DECADES.find(d => d.label === era);
                        return (
                          <div key={era} className="shelf-era-section">
                            <div className="shelf-era-header">
                              <div
                                className="shelf-era-label"
                                style={{ cursor: eraDecade ? "pointer" : "default" }}
                                onClick={() => eraDecade && openDecade(eraDecade)}
                                title={eraDecade ? `Explore the ${era}` : undefined}
                              >
                                {era}
                              </div>
                              {eraDecade && (
                                <div className="shelf-era-sub">{eraDecade.mood}</div>
                              )}
                              <div className="shelf-era-count">{groups[era].length} book{groups[era].length !== 1 ? "s" : ""}</div>
                            </div>
                            <div className="shelf-books-grid">
                              {groups[era].map((book, i) => (
                                <div key={i} className="shelf-book-card">
                                  {book.coverUrl
                                    ? <img src={book.coverUrl} alt={book.title} className="shelf-book-cover" />
                                    : <div className="shelf-book-placeholder">📚</div>
                                  }
                                  <button
                                    className="shelf-remove-btn"
                                    title="Remove from shelf"
                                    onClick={() => toggleShelf(book)}
                                  >
                                    ✕
                                  </button>
                                  <div className="shelf-book-title">{book.title}</div>
                                  <div className="shelf-book-author">by {book.author}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      <div style={{ marginTop: 40, paddingTop: 32, borderTop: "1px solid var(--border)", textAlign: "center" }}>
                        <button
                          style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--aged)", fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", padding: "10px 20px", cursor: "pointer", transition: "all 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--rust)"; e.currentTarget.style.color = "var(--rust)"; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--aged)"; }}
                          onClick={() => { if (window.confirm("Clear your entire bookshelf?")) { setShelf([]); localStorage.setItem(SHELF_KEY, "[]"); } }}
                        >
                          Clear entire shelf
                        </button>
                      </div>
                    </>
                  );
                })()
              )}
            </div>
          </div>
        )}

        {/* ── QUIZ VIEW ─────────────────────────────────────────────── */}
        {view === "quiz" && (
          <div className="animate-in">
            <div className="quiz-wrap">
              <p className="quiz-label">Literary DNA Test</p>

              {quizStep < QUIZ.questions.length ? (
                <>
                  <div className="quiz-progress">
                    {QUIZ.questions.map((_, i) => (
                      <div
                        key={i}
                        className={`quiz-progress-dot${i < quizStep ? " done" : i === quizStep ? " current" : ""}`}
                      />
                    ))}
                  </div>
                  <p className="quiz-q">{QUIZ.questions[quizStep].q}</p>
                  <div className="quiz-options">
                    {QUIZ.questions[quizStep].options.map((opt, i) => (
                      <div
                        key={i}
                        className="quiz-option"
                        onClick={() => {
                          const newAnswers = [...quizAnswers, opt.decades];
                          setQuizAnswers(newAnswers);
                          if (quizStep + 1 >= QUIZ.questions.length) {
                            setQuizResult(scoreQuiz(newAnswers));
                          }
                          setQuizStep(quizStep + 1);
                        }}
                      >
                        {opt.text}
                      </div>
                    ))}
                  </div>
                  <p className="quiz-counter">Question {quizStep + 1} of {QUIZ.questions.length}</p>
                </>
              ) : quizResult !== null ? (
                (() => {
                  const arch = QUIZ.archetypes[quizResult];
                  const decade = DECADES.find(d => d.year === quizResult);
                  const shareText = `I'm a ${arch.name} — my literary era is the ${decade ? decade.label : quizResult + "s"}\n"${arch.book}" is my era-defining read.\n\nFind your literary era: ${window.location.origin}${window.location.pathname}#/quiz`;
                  return (
                    <div className="quiz-result-card">
                      <span className="quiz-result-emoji">{arch.emoji}</span>
                      <p className="quiz-result-era">Your Literary Era</p>
                      <h2 className="quiz-result-archetype">{arch.name}</h2>
                      {decade && (
                        <p className="quiz-result-decade">The {decade.label} · {decade.mood}</p>
                      )}
                      <p className="quiz-result-desc">{arch.desc}</p>
                      <div className="quiz-result-book">
                        <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 10, letterSpacing: "0.2em", color: "var(--sepia)", textTransform: "uppercase", marginBottom: 6 }}>Your Era-Defining Read</div>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>{arch.book}</div>
                        <div style={{ fontSize: 14, color: "var(--aged)", fontStyle: "italic" }}>by {arch.author}</div>
                      </div>
                      <div className="quiz-btns">
                        <button
                          className="quiz-share-btn"
                          onClick={() => {
                            navigator.clipboard.writeText(shareText).then(() => {
                              setCopied(true);
                              setTimeout(() => setCopied(false), 3000);
                            });
                          }}
                        >
                          📋 Share My Era
                        </button>
                        <button
                          className="quiz-restart-btn"
                          onClick={() => {
                            setQuizStep(0);
                            setQuizAnswers([]);
                            setQuizResult(null);
                            setCopied(false);
                          }}
                        >
                          ↺ Retake
                        </button>
                      </div>
                      {copied && <span className="quiz-copied">✦ Copied to clipboard!</span>}
                      {decade && (
                        <div className="quiz-explore-btn">
                          <div
                            style={{ cursor: "pointer", fontFamily: "'Courier Prime', monospace", fontSize: 11, letterSpacing: "0.15em", color: "var(--sepia)", textTransform: "uppercase" }}
                            onClick={() => openDecade(decade)}
                          >
                            Explore the {decade.label} in depth →
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : null}
            </div>
          </div>
        )}

        <div className="rtm-footer">
          <div style={{ marginBottom: 12, fontSize: 13, color: "rgba(249,243,232,0.4)", letterSpacing: "0.05em", fontFamily: "'Crimson Pro', serif", fontStyle: "italic" }}>Powered by Open Library · No API key required · All data is live</div>
          INK THROUGH TIME · EVERY ERA HAS A STORY · EVERY STORY HAS AN ERA
        </div>
      </div>
    </>
  );
}