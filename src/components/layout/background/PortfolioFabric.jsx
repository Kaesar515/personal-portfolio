import { useEffect, useId, useRef } from 'react';
import { mountFabric } from './fabricRenderer.js';
import { mountFabricTextMask } from './fabricTextMask.js';
import './portfolio-fabric.css';

const terrainSeed = Math.floor(Math.random() * 999999) + 1;

export default function PortfolioFabric({ homeOpening }) {
  const layer = useRef(null);
  const canvas = useRef(null);
  const mask = useRef(null);
  const filter = useRef(null);
  const shapes = useRef(null);
  const maskId = `fabric-mask-${useId().replaceAll(':', '')}`;
  const filterId = `${maskId}-softness`;

  useEffect(() => mountFabric(canvas.current, terrainSeed), []);
  useEffect(() => mountFabricTextMask(layer.current, mask.current, filter.current, shapes.current), []);

  return (
    <div ref={layer} className="portfolio-fabric" aria-hidden="true">
      <canvas ref={canvas} className="portfolio-fabric__canvas" data-home={homeOpening ? '' : undefined} />
      <svg className="portfolio-fabric__definitions" width="0" height="0" focusable="false">
        <defs>
          <filter ref={filter} id={filterId} x="-48" y="-48" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="11.73" />
          </filter>
          <mask ref={mask} id={maskId} x="0" y="0" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
            <g filter={`url(#${filterId})`}>
              <g ref={shapes} fill="white" stroke="white" strokeWidth="7.82" strokeLinejoin="round" />
            </g>
          </mask>
        </defs>
      </svg>
      <div className="portfolio-fabric__text-blur" style={{ maskImage: `url(#${maskId})` }} />
    </div>
  );
}
