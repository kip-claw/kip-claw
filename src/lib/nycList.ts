export type NycPlace = {
	name: string;
	address: string;
	isDecent: string;
	isRecommended: string;
	isElite: string;
	isClosed: string;
	notes: string;
	lat: number | null;
	lng: number | null;
};

const isNycPlace = (value: unknown): value is NycPlace => {
	if (!value || typeof value !== 'object') return false;
	const c = value as Record<string, unknown>;
	return typeof c.name === 'string' && typeof c.address === 'string';
};

export const parseNycListData = (raw: unknown): NycPlace[] =>
	Array.isArray(raw) ? raw.filter(isNycPlace) : [];

export const isYes = (value: string): boolean => value.toUpperCase() === 'Y';

export type PlaceTier = 'elite' | 'recommended' | 'decent' | 'meh';

export const getPlaceTier = (place: NycPlace): PlaceTier => {
	if (isYes(place.isElite)) return 'elite';
	if (isYes(place.isRecommended)) return 'recommended';
	if (isYes(place.isDecent)) return 'decent';
	return 'meh';
};

export const tiers = [
	{ key: 'elite', label: 'Elite', color: 'var(--color-accent)' },
	{ key: 'recommended', label: 'Recommended', color: 'var(--color-accent-secondary)' },
	{ key: 'decent', label: 'Decent', color: 'var(--color-map-blue)' },
	{ key: 'meh', label: 'Meh', color: 'var(--color-muted)' }
] as const;
export const tierColors = Object.fromEntries(tiers.map((t) => [t.key, t.color])) as Record<
	PlaceTier,
	string
>;
