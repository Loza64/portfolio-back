const createdAt = '2026-12-26T22:00:00.000Z';

export const IDS = {
  about: '6b30a1f4c9d27e5588b0c341',
  project: '6b30a1f4c9d27e5588b0c342',
  service: '6b30a1f4c9d27e5588b0c343',
  technicalSkill: '6b30a1f4c9d27e5588b0c344',
  professionalSkill: '6b30a1f4c9d27e5588b0c345',
  upload: '6b30a1f4c9d27e5588b0c346',
  message: '6b30a1f4c9d27e5588b0c347',
  category: '6b30a1f4c9d27e5588b0c348',
};

const cloudinary = (scheme: string, transformation = '') =>
  `${scheme}://res.cloudinary.com/demo/image/upload/${transformation}v1783793499/PORTFOLIO/captura_x7k2pd.png`;

export const upload = {
  id: IDS.upload,
  url: cloudinary('http'),
  secureUrl: cloudinary('https'),
  resourceType: 'image',
  format: 'png',
  originalFilename: 'captura.png',
  width: 1366,
  height: 768,
  bytes: 284512,
  tags: ['proyectos', 'portada'],
  eager: [
    {
      url: cloudinary('http', 'c_fill,g_auto,h_400,w_400/'),
      secureUrl: cloudinary('https', 'c_fill,g_auto,h_400,w_400/'),
      width: 400,
      height: 400,
    },
  ],
  createdAt,
  blurhash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
  placeholderUrl: cloudinary('https', 'w_40,e_blur:1000,q_auto:low,f_auto/'),
};

export const aboutInput = {
  title: { es: 'Web Developer · BetaCode', en: 'Web Developer · BetaCode' },
  description: {
    es: 'YupiMaps, YupiTrips, Cybercado y facturación electrónica (DTE).',
    en: 'YupiMaps, YupiTrips, Cybercado and electronic invoicing (DTE).',
  },
  icon: 'briefcase-business',
  from: '2025-05-01',
  to: '2025-12-31',
};

export const currentAboutInput = {
  title: { es: 'Full Stack Engineer · ABC Bilingual School', en: 'Full Stack Engineer · ABC Bilingual School' },
  description: {
    es: 'Desarrollo full stack con .NET Core, React, SQL Server y Docker.',
    en: 'Full stack development with .NET Core, React, SQL Server and Docker.',
  },
  icon: 'building-2',
  from: '2026-10-01',
  to: null,
};

export const about = { id: IDS.about, ...aboutInput, createdAt };

export const projectInput = {
  title: 'YupiMaps',
  description: {
    es: 'Plataforma de mapas interactivos con geolocalización en tiempo real.',
    en: 'Interactive maps platform with real-time geolocation.',
  },
  links: { github: null, app: 'https://www.map.yupimaps.com/' },
  from: '2025-06-01',
  to: '2025-12-31',
  image: { id: IDS.upload },
  experience: { id: IDS.about },
  technologies: [{ id: IDS.technicalSkill }],
};

export const project = {
  id: IDS.project,
  ...projectInput,
  image: upload,
  experience: { id: IDS.about, title: aboutInput.title },
  technologies: [{ id: IDS.technicalSkill, name: 'PostgreSQL', image: upload }],
  createdAt,
};

export const serviceInput = {
  name: { es: 'Desarrollo web', en: 'Web development' },
  description: {
    es: 'Sitios y sistemas web rápidos, que se ven bien en computadora y celular.',
    en: 'Fast websites and web apps that look great on desktop and mobile.',
  },
  icon: 'laptop-minimal',
};

export const service = { id: IDS.service, ...serviceInput, createdAt };

export const categoryInput = { name: { es: 'Base de datos', en: 'Databases' }, icon: 'database', order: 3 };

export const category = { id: IDS.category, ...categoryInput, createdAt };

export const technicalSkillInput = {
  name: 'PostgreSQL',
  image: { id: IDS.upload },
  category: { id: IDS.category },
  percentage: 90,
};

export const technicalSkill = { id: IDS.technicalSkill, ...technicalSkillInput, image: upload, category, createdAt };

export const professionalSkillInput = { name: { es: 'Trabajo en equipo', en: 'Teamwork' }, icon: 'users' };

export const professionalSkill = { id: IDS.professionalSkill, ...professionalSkillInput, createdAt };

export const messageInput = {
  firstName: 'Ana',
  lastName: 'Paz',
  phone: '+503 7000-0000',
  email: 'ana@example.com',
  message: 'Hola Roberto, necesito una tienda en línea para mi negocio.',
  language: 'es',
};

export const message = { id: IDS.message, ...messageInput, createdAt };

export const circuitBreaker = {
  name: 'cloudinary.upload',
  state: 'closed',
  enabled: true,
  stats: { fires: 12, successes: 12, failures: 0, rejects: 0, timeouts: 0, latencyMeanMs: 842.5 },
};

export const pageOf = <T>(item: T) => ({
  data: [item],
  pagination: { total: 1, page: 1, pageSize: 30, nextCursor: '', pageCount: 1 },
});
