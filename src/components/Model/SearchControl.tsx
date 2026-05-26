import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet-geosearch/dist/geosearch.css";

type SearchControlProps = {
  onSearch?: (location: unknown) => void;
};

const SearchControl = ({ onSearch }: SearchControlProps) => {
  const map = useMap();

  useEffect(() => {
    const provider = new OpenStreetMapProvider();

    const searchControl = new GeoSearchControl({
      provider,
      style: "bar",
      showMarker: true,
      showPopup: false,
      autoClose: true,
      retainZoomLevel: false,
    });

    map.addControl(searchControl);

    const handleLocation = (result: any) => {
      onSearch?.(result.location);
    };

    map.on("geosearch/showlocation", handleLocation);

    return () => {
      map.off("geosearch/showlocation", handleLocation);
      map.removeControl(searchControl);
    };
  }, [map, onSearch]);

  return null;
};

export default SearchControl;
