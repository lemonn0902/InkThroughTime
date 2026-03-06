// ─── Open Library ────────────────────────────────────────────────────────────
// No API key needed. Docs: https://openlibrary.org/dev/docs/api

const OL_SEARCH = "https://openlibrary.org/search.json";
const OL_COVER = "https://covers.openlibrary.org/b";

// ─── Junk filter ─────────────────────────────────────────────────────────────
// Open Library's edition-count sort surfaces generic blank notebooks, sketchbooks,
// puzzle/activity books, etc. This filter removes them.
const JUNK_TITLE_RE = /\b(notebook|sketchbook|sketch book|journal|planner|coloring|colouring|sudoku|puzzle|maze|diary|log\s*book|mileage|workbook|activity book|composition book|notepad|doodle|crossword|word search|mandala|bullet journal|tracker|to[- ]do|lined paper|graph paper|dot grid|blank book|coloring book|colouring book|sticker|address book|password book|guest book|autograph|birthday book|reading log|habit tracker|gratitude)\b/i;

const JUNK_SUBJECT_RE = /^(notebooks|diaries|blank books|journals|notepads|sketchbooks|stationery|games|puzzles|crafts|activity books)$/i;

function isJunk(doc) {
  if (!doc.title) return true;
  if (JUNK_TITLE_RE.test(doc.title)) return true;
  // Author names that are just "[Name] Drawing", "[Name] Publishing", etc. → self-pub junk
  const author = doc.author_name?.[0] ?? '';
  if (/\b(drawing|publishing|press|prints|notebooks?)$/i.test(author) && !(doc.subject?.length)) return true;
  // If every subject is a junk subject, skip
  if (doc.subject?.length && doc.subject.every((s) => JUNK_SUBJECT_RE.test(s))) return true;
  return false;
}

/**
 * Search Open Library for a single book and return enriched metadata.
 */
export async function fetchBookDetails(title, author) {
    try {
        const q = encodeURIComponent(`${title} ${author || ""}`.trim());
        const res = await fetch(
            `${OL_SEARCH}?q=${q}&limit=1&fields=key,title,author_name,first_publish_year,cover_i,subject`
        );
        if (!res.ok) throw new Error("OL search failed");
        const data = await res.json();
        const doc = data.docs?.[0];
        if (!doc) return null;
        const coverId = doc.cover_i;
        return {
            olid: doc.key,
            coverId,
            coverUrl: coverId ? `${OL_COVER}/id/${coverId}-M.jpg` : null,
            coverUrlLarge: coverId ? `${OL_COVER}/id/${coverId}-L.jpg` : null,
            firstPublished: doc.first_publish_year,
            subjects: doc.subject?.slice(0, 4) ?? [],
            authorName: doc.author_name?.[0] ?? author,
        };
    } catch {
        return null;
    }
}

/**
 * Enrich a list of curated books with real Open Library metadata (covers, year, subjects).
 * books: [{ title, author, note, ... }]
 */
export async function enrichBooks(books) {
    const results = await Promise.all(
        books.map(async (book) => {
            const details = await fetchBookDetails(book.title, book.author);
            return { ...book, details };
        })
    );
    return results;
}

/**
 * Fetch popular books from a specific decade using Open Library.
 * startYear: e.g. 1940  →  searches 1940–1949
 * Returns: [{ title, author, details: { coverUrl, firstPublished, subjects, ... } }]
 */
export async function fetchDecadeBestsellers(startYear) {
    const endYear = startYear + 9;
    // For recent decades, sort by want_to_read (social shelving signal, like Goodreads).
    // For older decades, sort by editions (broader catalogue coverage).
    const sortBy = startYear >= 2010 ? 'want_to_read' : 'editions';
    const query = encodeURIComponent(`first_publish_year:[${startYear} TO ${endYear}] language:eng`);
    const fields = "key,title,author_name,first_publish_year,cover_i,subject,edition_count";
    const res = await fetch(
        `${OL_SEARCH}?q=${query}&sort=${sortBy}&limit=100&fields=${fields}`
    );
    if (!res.ok) throw new Error("OL decade search failed");
    const data = await res.json();

    const valid = (data.docs ?? []).filter((d) => d.title && d.author_name?.length && !isJunk(d));
    const withCover    = valid.filter((d) => d.cover_i);
    const withoutCover = valid.filter((d) => !d.cover_i);
    const merged = [...withCover, ...withoutCover].slice(0, 30);

    return merged.map((doc) => ({
        title: doc.title,
        author: doc.author_name?.[0] ?? "Unknown",
        details: {
            olid: doc.key,
            coverId: doc.cover_i,
            coverUrl: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-M.jpg` : null,
            coverUrlLarge: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-L.jpg` : null,
            firstPublished: doc.first_publish_year,
            subjects: doc.subject?.slice(0, 4) ?? [],
            authorName: doc.author_name?.[0],
            editionCount: doc.edition_count,
        },
    }));
}

/**
 * Extract the most meaningful content words from a decade mood string.
 * Used to build a thematic search query dynamically.
 */
function extractKeywords(mood) {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'its', 'that', 'this', 'age', 'roars', 'turns',
  ]);
  return mood
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w))
    .slice(0, 3)
    .join(' ');
}

/**
 * Fetch books "written in response" to a decade.
 * Derives keywords dynamically from the decade's mood string and queries
 * Open Library for thematically relevant titles published in or shortly
 * after the decade (decade year + 15).
 *
 * @param {number} startYear  - e.g. 1940
 * @param {string} mood       - e.g. "War & disillusionment"
 */
export async function fetchDecadeResponse(startYear, mood) {
  const keywords = extractKeywords(mood);
  const endYear = startYear + 15;
  const query = encodeURIComponent(
    `${keywords} first_publish_year:[${startYear} TO ${endYear}] language:eng`
  );
  const fields = 'key,title,author_name,first_publish_year,cover_i,subject,edition_count';
  const res = await fetch(
    `${OL_SEARCH}?q=${query}&sort=editions&limit=100&fields=${fields}`
  );
  if (!res.ok) throw new Error('OL response search failed');
  const data = await res.json();
  const valid = (data.docs ?? []).filter((d) => d.title && d.author_name?.length && !isJunk(d));
  const withCover    = valid.filter((d) => d.cover_i);
  const withoutCover = valid.filter((d) => !d.cover_i);
  const merged = [...withCover, ...withoutCover].slice(0, 8);
  return merged.map((doc) => ({
    title: doc.title,
    author: doc.author_name?.[0] ?? 'Unknown',
    details: {
      olid: doc.key,
      coverId: doc.cover_i,
      coverUrl: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-M.jpg` : null,
      coverUrlLarge: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-L.jpg` : null,
      firstPublished: doc.first_publish_year,
      subjects: doc.subject?.slice(0, 4) ?? [],
      authorName: doc.author_name?.[0],
      editionCount: doc.edition_count,
    },
  }));
}

/**
 * Fetch "library favorites" for a decade.
 * Queries Open Library for English books published within the decade and
 * sorts by `readinglog` — the number of times users have logged the book
 * as read. This is the closest proxy for real-world library circulation.
 *
 * @param {number} startYear  - e.g. 1940
 */
export async function fetchDecadeLibraryFavorites(startYear) {
  const endYear = startYear + 9;
  const query = encodeURIComponent(
    `first_publish_year:[${startYear} TO ${endYear}] language:eng`
  );
  const fields = 'key,title,author_name,first_publish_year,cover_i,subject,edition_count';
  const res = await fetch(
    `${OL_SEARCH}?q=${query}&sort=readinglog&limit=100&fields=${fields}`
  );
  if (!res.ok) throw new Error('OL library search failed');
  const data = await res.json();
  const valid = (data.docs ?? []).filter((d) => d.title && d.author_name?.length && !isJunk(d));
  const withCover    = valid.filter((d) => d.cover_i);
  const withoutCover = valid.filter((d) => !d.cover_i);
  const merged = [...withCover, ...withoutCover].slice(0, 8);
  return merged.map((doc) => ({
    title: doc.title,
    author: doc.author_name?.[0] ?? 'Unknown',
    details: {
      olid: doc.key,
      coverId: doc.cover_i,
      coverUrl: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-M.jpg` : null,
      coverUrlLarge: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-L.jpg` : null,
      firstPublished: doc.first_publish_year,
      subjects: doc.subject?.slice(0, 4) ?? [],
      authorName: doc.author_name?.[0],
      editionCount: doc.edition_count,
    },
  }));
}

/**
 * Search for a book by title and return enriched metadata including
 * first publish year — used to match the book to a historical era.
 *
 * @param {string} query - book title to search for
 */
export async function searchBookByTitle(query) {
  try {
    const q = encodeURIComponent(query.trim());
    const fields = 'key,title,author_name,first_publish_year,cover_i,subject,edition_count';
    const res = await fetch(
      `${OL_SEARCH}?q=${q}&limit=5&fields=${fields}`
    );
    if (!res.ok) throw new Error('OL search failed');
    const data = await res.json();
    const docs = (data.docs ?? []).filter((d) => d.title && d.first_publish_year);
    if (!docs.length) return null;
    const doc = docs[0];
    return {
      title: doc.title,
      author: doc.author_name?.[0] ?? 'Unknown',
      firstPublished: doc.first_publish_year,
      coverId: doc.cover_i,
      coverUrl: doc.cover_i ? `${OL_COVER}/id/${doc.cover_i}-L.jpg` : null,
      subjects: doc.subject?.slice(0, 6) ?? [],
      editionCount: doc.edition_count ?? null,
      olid: doc.key,
    };
  } catch {
    return null;
  }
}

/**
 * Fetch full work details from Open Library's Works API.
 * Returns the book description, subject places, subject times, and subject people.
 *
 * @param {string} olid - e.g. "/works/OL45883W"
 */
export async function fetchWorkDetails(olid) {
  try {
    if (!olid) return null;
    const res = await fetch(`https://openlibrary.org${olid}.json`);
    if (!res.ok) return null;
    const data = await res.json();
    const description =
      typeof data.description === 'string'
        ? data.description
        : data.description?.value ?? null;
    return {
      description,
      subjectPlaces: data.subject_places?.slice(0, 5) ?? [],
      subjectTimes:  data.subject_times?.slice(0, 4) ?? [],
      subjectPeople: data.subject_people?.slice(0, 4) ?? [],
    };
  } catch {
    return null;
  }
}

// ─── NYT Books API (optional) ──────────────────────────────────────────────
// Requires VITE_NYT_API_KEY in .env.local — free tier: 1 000 req/day
// https://developer.nytimes.com/

const NYT_KEY = import.meta.env.VITE_NYT_API_KEY;
const NYT_BASE = "https://api.nytimes.com/svc/books/v3";

export async function fetchNYTBestsellers(
    date = "current",
    list = "combined-print-and-e-book-fiction"
) {
    if (!NYT_KEY) throw new Error("VITE_NYT_API_KEY not set");
    const url = `${NYT_BASE}/lists/${date}/${list}.json?api-key=${NYT_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`NYT API error: ${res.status}`);
    const data = await res.json();
    return (data.results?.books ?? []).map((b) => ({
        title: b.title,
        author: b.author,
        rank: b.rank,
        weeksOnList: b.weeks_on_list,
        description: b.description,
        coverUrl: b.book_image,
        amazonUrl: b.amazon_product_url,
        publisher: b.publisher,
    }));
}
