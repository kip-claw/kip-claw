import { boschFeed, jsonFeed } from '$lib/feeds';

export const prerender = true;
export const GET = () => jsonFeed(boschFeed);
