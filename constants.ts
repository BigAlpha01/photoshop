import { StyleOption } from './types';

export const HEADSHOT_STYLES: StyleOption[] = [
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Professional grey backdrop, suit or blazer',
    prompt: 'Transform this person into a professional corporate headshot. Wear a sharp dark suit or blazer. Use a neutral studio grey background. Soft, even lighting. High quality, photorealistic, 4k.',
    icon: 'briefcase',
  },
  {
    id: 'tech',
    name: 'Modern Tech',
    description: 'Casual but smart, bright modern office',
    prompt: 'Transform this person into a modern tech industry headshot. Wear smart casual attire (e.g., high quality t-shirt or casual shirt). Background should be a blurred, bright modern open-plan office with glass and light wood. Friendly, approachable expression. High quality, photorealistic.',
    icon: 'monitor',
  },
  {
    id: 'outdoor',
    name: 'Outdoor Natural',
    description: 'Soft sunlight, nature or city bokeh',
    prompt: 'Transform this person into a professional outdoor headshot. Wear business casual clothing. Background should be a blurred city park or street with beautiful golden hour natural lighting. Bokeh effect. Fresh and vibrant. High quality, photorealistic.',
    icon: 'sun',
  },
  {
    id: 'studio-bw',
    name: 'Studio B&W',
    description: 'Artistic black and white portrait',
    prompt: 'Transform this person into an artistic black and white studio headshot. Dramatic lighting, high contrast. Black background. Focus on facial features and expression. Professional photography style.',
    icon: 'camera',
  },
];
