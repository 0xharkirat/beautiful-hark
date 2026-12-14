/**
 * Single dynamic endpoint for every island refetch the Tina bridge sends.
 * Each design has its own registry (its own components), so the visual
 * editor re-renders an island in whichever design the editor has selected,
 * read from the same `design` cookie the site uses.
 */
import type { APIRoute } from 'astro';
import { experimental_createIslandRoute } from '@tinacms/astro/experimental';
import { islands as evilrabbit } from '../../designs/evilrabbit/lib/islands';
import { islands as emil } from '../../designs/emil/lib/islands';
import { islands as jakub } from '../../designs/jakub/lib/islands';
import { islands as shadcn } from '../../designs/shadcn/lib/islands';
import designs from '../../lib/designs.json';

export const prerender = false;

const routes: Record<string, APIRoute> = {
  evilrabbit: experimental_createIslandRoute(evilrabbit),
  emil: experimental_createIslandRoute(emil),
  jakub: experimental_createIslandRoute(jakub),
  shadcn: experimental_createIslandRoute(shadcn),
};

export const ALL: APIRoute = (context) => {
  const id = context.cookies.get('design')?.value ?? '';
  return (routes[id] ?? routes[designs.default])(context);
};
