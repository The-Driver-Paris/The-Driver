// Interface text of the public blog, per language.
import type { Locale } from './database.types';

interface BlogStrings {
  heading: string; intro: string; topics: string; all: string; unavailable: string; empty: string;
  minRead: string; pages: string; newer: string; older: string; allArticles: string; share: string; keepReading: string;
}

export const BLOG_STRINGS: Record<Locale, BlogStrings> = {
  en: {
    heading: 'The Driver blog',
    intro: 'Guides and tips for getting around Paris — airports, Disneyland, day trips.',
    topics: 'Topics', all: 'All',
    unavailable: 'The blog is briefly unavailable. Please try again shortly.',
    empty: 'No articles yet — check back soon.',
    minRead: 'min read', pages: 'Pages', newer: 'Newer', older: 'Older',
    allArticles: 'All articles', share: 'Share:', keepReading: 'Keep reading',
  },
  fr: {
    heading: 'Le blog The Driver',
    intro: 'Guides et conseils pour se déplacer à Paris : aéroports, Disneyland, excursions.',
    topics: 'Thèmes', all: 'Tous',
    unavailable: 'Le blog est momentanément indisponible. Réessayez dans un instant.',
    empty: 'Aucun article pour le moment.',
    minRead: 'min de lecture', pages: 'Pages', newer: 'Plus récents', older: 'Plus anciens',
    allArticles: 'Tous les articles', share: 'Partager :', keepReading: 'À lire aussi',
  },
  es: {
    heading: 'El blog de The Driver',
    intro: 'Guías y consejos para moverse por París: aeropuertos, Disneyland, excursiones.',
    topics: 'Temas', all: 'Todos',
    unavailable: 'El blog no está disponible en este momento. Inténtelo de nuevo en unos instantes.',
    empty: 'Todavía no hay artículos.',
    minRead: 'min de lectura', pages: 'Páginas', newer: 'Más recientes', older: 'Más antiguos',
    allArticles: 'Todos los artículos', share: 'Compartir:', keepReading: 'Seguir leyendo',
  },
  it: {
    heading: 'Il blog di The Driver',
    intro: 'Guide e consigli per muoversi a Parigi: aeroporti, Disneyland, gite.',
    topics: 'Argomenti', all: 'Tutti',
    unavailable: 'Il blog non è al momento disponibile. Riprovi tra poco.',
    empty: 'Ancora nessun articolo.',
    minRead: 'min di lettura', pages: 'Pagine', newer: 'Più recenti', older: 'Meno recenti',
    allArticles: 'Tutti gli articoli', share: 'Condividi:', keepReading: 'Continua a leggere',
  },
};
