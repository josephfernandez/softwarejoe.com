import type { APIRoute } from 'astro';
import { searchEntries } from '../lib/search-entries';

export const GET: APIRoute = async () => Response.json(await searchEntries());
