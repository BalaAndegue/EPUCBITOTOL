'use client';

import { useState } from 'react';
import { mapSize, regions, toMap, type RegionId } from '@/lib/cameroon-map';

export type City = {
  id: string;
  name: string;
  region: string;
  regionId: RegionId;
  text: string;
  label: string | null;
  lat: number;
  lng: number;
  /** Côté où écrire le nom, pour que les villes voisines ne se chevauchent pas. */
  side: 'left' | 'right';
};

type Props = { cities: City[]; mapLabel: string };

const MARGIN = 70;

export default function CityExplorer({ cities, mapLabel }: Props) {
  const [activeId, setActiveId] = useState(cities[0].id);
  const active = cities.find((city) => city.id === activeId);

  return (
    <div className="mt-8 grid items-start gap-x-16 gap-y-10 md:grid-cols-[1.25fr_1fr]">
      <ul className="border-t border-line">
        {cities.map((city) => (
          <li key={city.id} className="border-b border-line">
            <button
              type="button"
              onClick={() => setActiveId(city.id)}
              aria-pressed={activeId === city.id}
              className="w-full border-l-4 border-transparent py-5 pl-4 text-left hover:bg-paper aria-pressed:border-gold aria-pressed:bg-paper"
            >
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-heading text-xl font-bold">{city.name}</span>
                {city.label && <span className="tag tag-soft">{city.label}</span>}
              </span>
              <span className="block text-ink-soft">{city.region}</span>
              <span className="mt-1 block">{city.text}</span>
            </button>
          </li>
        ))}
      </ul>

      <svg
        viewBox={`${-MARGIN} -10 ${mapSize.width + MARGIN + 10} ${mapSize.height + 20}`}
        role="img"
        aria-label={mapLabel}
        className="mx-auto max-h-[40rem] w-full max-w-md"
      >
        {regions.map(({ id, path }) => (
          <path
            key={id}
            d={path}
            stroke="var(--white)"
            strokeWidth={2}
            strokeLinejoin="round"
            fill={id === active?.regionId ? 'var(--violet)' : 'var(--map-land)'}
            className="transition-colors"
          />
        ))}
        {[...cities]
          .sort((a, b) => Number(a.id === activeId) - Number(b.id === activeId))
          .map((city) => {
            const { x, y } = toMap(city.lat, city.lng);
            const selected = city.id === activeId;
            return (
              <g key={city.id} onClick={() => setActiveId(city.id)} className="cursor-pointer">
                <circle cx={x} cy={y} r={selected ? 9 : 7} fill={selected ? 'var(--gold)' : 'var(--violet)'} stroke="var(--white)" strokeWidth={3} />
                <text
                  x={city.side === 'left' ? x - 16 : x + 16}
                  y={y + 8}
                  textAnchor={city.side === 'left' ? 'end' : 'start'}
                  fontSize={24}
                  fontWeight={selected ? 700 : 600}
                  fill="var(--ink)"
                  stroke="var(--white)"
                  strokeWidth={6}
                  paintOrder="stroke"
                >
                  {city.name}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}
