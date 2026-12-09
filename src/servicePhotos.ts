import sources from './photoSources.json';

export type Photo = { local: string; remote: string };

function photo(source: { file: string; url: string }): Photo {
  return { local: `${import.meta.env.BASE_URL}images/${source.file}`, remote: source.url };
}

export const heroPhoto = photo(sources.hero);

export function getServicePhoto(id: string): Photo {
  const source = sources[id as keyof typeof sources];
  return source ? photo(source) : heroPhoto;
}
