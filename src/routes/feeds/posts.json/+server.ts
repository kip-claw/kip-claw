import { jsonFeed, postsFeed } from '$lib/feeds';

export const prerender = true;
export const GET = () => jsonFeed(postsFeed);
