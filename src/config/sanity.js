import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

const SANITY_PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID?.trim();

// Instantiate Sanity only when a valid projectId is configured so placeholders never crash module load.
export const isSanityConfigured = Boolean(
    SANITY_PROJECT_ID &&
    SANITY_PROJECT_ID !== 'YOUR_PROJECT_ID' &&
    /^[a-z0-9-]+$/.test(SANITY_PROJECT_ID)
);

export const sanityClient = isSanityConfigured
    ? createClient({
        projectId: SANITY_PROJECT_ID,
        dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
        useCdn: true,
        apiVersion: '2024-03-01',
    })
    : null;

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

// Funkcja pomocnicza do generowania adresów URL obrazków z Sanity
export const urlFor = (source) => (builder && source ? builder.image(source) : null);

// Funkcja pomocnicza do zamiany domeny Sanity na proxy w Cloudflare
export const getProxyUrl = (imageBuilder) => {
    if (!imageBuilder) return null;
    const url = imageBuilder.url();
    if (url && typeof window !== 'undefined') {
        return url.replace('https://cdn.sanity.io', '/sanity-cdn');
    }
    return url;
};
