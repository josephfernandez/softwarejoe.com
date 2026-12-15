import {channelUrl} from './channel.mjs';

// Use the same name as the visible byline and stable IDs across separate pages.
export const joe = {
  '@type': 'Person',
  '@id': 'https://softwarejoe.com/about/#joe',
  name: 'Joe Fernandez',
  alternateName: ['Joseph Fernandez', 'Software Joe'],
  url: 'https://softwarejoe.com/about/'
};

export const founder = {
  ...joe,
  image: 'https://softwarejoe.com/joe.jpg',
  jobTitle: 'Senior Software Engineer & Consultant',
  sameAs: ['https://x.com/CryptLFG', 'https://www.linkedin.com/in/jfernandez1988/', 'https://github.com/josephfernandez']
};

export const business = {
  '@type': 'Organization',
  '@id': 'https://softwarejoe.com/#business',
  name: 'Software Joe',
  url: 'https://softwarejoe.com/',
  logo: 'https://softwarejoe.com/apple-touch-icon.png',
  sameAs: [channelUrl]
};

export const practice = {
  ...business,
  founder,
  email: 'joe@softwarejoe.com',
  telephone: '+16508046179',
  address: {'@type': 'PostalAddress', addressLocality: 'Oxnard', addressRegion: 'CA', addressCountry: 'US'}
};
