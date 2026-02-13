import { useState, useRef } from "react";

const SHELF_WIDTH_CM = 100;
const SHELF_HEIGHT_CM = 200;
const SCALE = 3.5;

const SAMPLE_PRODUCTS = [
  { id: 1, naam: "Verfblik 10L", breedte: 20, hoogte: 30, kleur: "#e67e22", presentatie: "staand", facings: 2 },
  { id: 2, naam: "Plamuurmes", breedte: 5, hoogte: 25, kleur: "#3498db", presentatie: "hangend", facings: 4 },
  { id: 3, naam: "Rolset", breedte: 15, hoogte: 20, kleur: "#2ecc71", presentatie: "staand", facings: 3 },
  { id: 4, naam: "Afplaktape", breedte: 6, hoogte: 6, kleur: "#e74c3c", presentatie: "hangend", facings: 5 },
  { id: 5, naam: "Kwast 5cm", breedte: 8, hoogte: 22, kleur: "#9b59b6", presentatie: "hangend", facings: 3 },
  { id: 6, naam: "Spackle 1kg", breedte: 12, hoogte: 18, kleur: "#f39c12", presentatie: "staand", facings: 2 },
];

const SHELF_LEVELS = [170, 130, 95, 60, 25];

function generateLayout(products) {
  let layout = [];
  let shelfIdx = 0;
  for (let product of products) {
    const shelf = SHELF_LEVELS[shelfIdx % SHELF_LEVELS.length];
    let x = 2;
    for (let f = 0; f < Math.min(product.facings, 3); f++) {
      if (x + product.breedte > SHELF_WIDTH_CM) break;
      layout.push({ ...product, x, y: shelf, uniqueId: `${product.id}-${f}` });
      x += product.breedte + 1;
    }
    shelfIdx++;
  }
  return layout;
}

export default function SchapVisualizer() {
  const [placedProducts, setPlacedProducts] = useState(generateLayout(SAMPLE_PRODUCTS));
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState(null);
  const svgRef = useRef(null);

  const shelfW = SHELF_WIDTH_CM * SCALE;
  const shelfH = SHELF_HEIGHT_CM * SCALE;

  function getSVGCoords(e) {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / SCALE, y: (e.clientY - rect.top) / SCALE };
  }

  function onMouseDown(e, prod) {
    e.preventDefault();
    const coords = getSVGCoords(e);
    setDragging(prod.uniqueId);
    setSelected(prod.uniqueId);
    setDragOffset({ x: coords.x - prod.x, y: coords.y - prod.y });
  }

  function onMouseMove(e) {
    if (!dragging) return;
    const coords = getSVGCoords(e);
    setPlacedProducts((prev) =>
      prev.map((p) =>
        p.uniqueId === dragging
          ? { ...p, x: Math.max(0, Math.min(SHELF_WIDTH_CM - p.breedte, coords.x - dragOffset.x)), y: Math.max(p.hoogte, Math.min(SHELF_HEIGHT_CM, coords.y - dragOffset.y)) }
          : p
      )
    );
  }

  function onMouseUp() {
    if (dragging) {
      setPlacedProducts((prev) =>
        prev.map((p) =>
          p.uniqueId === dragging
            ? { ...p, y: SHELF_LEVELS.reduce((prev, curr) => Math.abs(curr - p.y) < Math.abs(prev - p.y) ? curr : prev) }
            : p
        )
      );
    }
    setDragging(null);
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Schap Visualizer</h1>
          <p className="text-gray-500 text-sm mt-1">Bouwmarkt schapindeling · 1m × 2m · Drag & drop om aan te passen</p>
        </div>

        <div className="flex gap-6">
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Schapweergave (1:3.5 schaal)</span>
                <button onClick={() => { setPlacedProducts(generateLayout(SAMPLE_PRODUCTS)); setSelected(null); }} className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full hover:bg-blue-100 transition">↺ Reset</button>
              </div>

              <svg ref={svgRef} width={shelfW} height={shelfH} style={{ cursor: dragging ? "grabbing" : "default", userSelect: "none" }} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
                <rect width={shelfW} height={shelfH} fill="#f8f4ef" rx="4" />
                <rect x={0} y={0} width={6} height={shelfH} fill="#c8b89a" />
                <rect x={shelfW - 6} y={0} width={6} height={shelfH} fill="#c8b89a" />

                {SHELF_LEVELS.map((levelCm, i) => (
                  <g key={i}>
                    <rect x={6} y={shelfH - levelCm * SCALE} width={shelfW - 12} height={8} fill="#c8b89a" rx="2" />
                    <text x={shelfW - 10} y={shelfH - levelCm * SCALE - 4} textAnchor="end" fontSize="9" fill="#999">{levelCm}cm</text>
                  </g>
                ))}

                <rect x={0} y={shelfH - 8} width={shelfW} height={8} fill="#a0856b" />

                {placedProducts.map((prod) => {
                  const px = 6 + prod.x * SCALE;
                  const py = shelfH - prod.y * SCALE - prod.hoogte * SCALE;
                  const pw = prod.breedte * SCALE;
                  const ph = prod.hoogte * SCALE;
                  const isSelected = selected === prod.uniqueId;
                  return (
                    <g key={prod.uniqueId} onMouseDown={(e) => onMouseDown(e, prod)} style={{ cursor: "grab" }}>
                      {prod.presentatie === "hangend" && <line x1={px + pw / 2} y1={py} x2={px + pw / 2} y2={py - 8} stroke="#888" strokeWidth="2" />}
                      <rect x={px} y={py} width={pw} height={ph} fill={prod.kleur} rx="3" opacity={0.85} stroke={isSelected ? "#1a1a1a" : "transparent"} strokeWidth={isSelected ? 2 : 0} />
                      {ph > 18 && <text x={px + pw / 2} y={py + ph / 2 + 4} textAnchor="middle" fontSize={Math.min(10, pw * 0.45)} fill="white" fontWeight="600" style={{ pointerEvents: "none" }}>{prod.naam.split(" ")[0]}</text>}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="w-56 flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Assortiment</h2>
              {SAMPLE_PRODUCTS.map((p) => (
                <div key={p.id} className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: p.kleur }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 truncate">{p.naam}</p>
                    <p className="text-xs text-gray-400">{p.breedte}×{p.hoogte}cm · {p.presentatie}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-4 text-xs text-gray-500">
              <h2 className="text-sm font-semibold text-gray-700 mb-2">Legenda</h2>
              <p>⌐ Haak = hangend product</p>
              <p className="mt-1">Klik = selecteren</p>
              <p className="mt-1">Sleep = verplaatsen</p>
              <p className="mt-1">Snaps naar dichtstbijzijnde plank</p>
            </div>

            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-3 px-4 rounded-2xl shadow transition">
              📤 Indeling versturen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}