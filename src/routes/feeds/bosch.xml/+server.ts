import { boschFeed, rssFeed } from '$lib/feeds';

export const prerender = true;
export const GET = () => rssFeed(boschFeed);
