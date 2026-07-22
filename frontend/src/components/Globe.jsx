import React, { useEffect, useRef, useState } from "react";
import GlobeGL from "react-globe.gl";
import * as topojson from "topojson-client";

const STATUS_COLOR = {
  visited: "#1D9E75",
  draft: "#D85A30",
  not_yet: "rgba(200,200,200,0.15)",
};

export default function Globe({ countriesData, onSelectCountry }) {
  const globeRef = useRef();
  const [polygons, setPolygons] = useState([]);

  useEffect(() => {
    fetch("https://unpkg.com/world-atlas@2.0.2/countries-110m.json")
      .then((r) => r.json())
      .then((topo) => {
        const features = topojson.feature(topo, topo.objects.countries).features;
        setPolygons(features);
      });
  }, []);

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.pointOfView({ altitude: 2.2 }, 0);
      globeRef.current.controls().autoRotate = false;
    }
  }, []);

  function countryForFeature(feature) {
    // world-atlas numeric id matches our countries.iso_numeric, zero-padded to 3 digits
    const isoNumeric = String(feature.id).padStart(3, "0");
    return countriesData.find((c) => c.iso_numeric === isoNumeric);
  }

  return (
    <GlobeGL
      ref={globeRef}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
      backgroundColor="rgba(0,0,0,0)"
      polygonsData={polygons}
      polygonCapColor={(feature) => {
        const country = countryForFeature(feature);
        return STATUS_COLOR[country?.status || "not_yet"];
      }}
      polygonSideColor={() => "rgba(0,0,0,0.15)"}
      polygonStrokeColor={() => "#222"}
      polygonAltitude={0.006}
      polygonLabel={(feature) => {
        const country = countryForFeature(feature);
        return `<div style="background:#111;color:#eee;padding:4px 8px;border-radius:4px;font-size:12px;">
          ${country?.name || feature.properties.name}
        </div>`;
      }}
      onPolygonClick={(feature) => {
        const country = countryForFeature(feature);
        if (country) onSelectCountry(country);
      }}
      width={undefined}
      height={520}
    />
  );
}
