/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_TOILET_API_KEY: string;
  readonly VITE_KAKAO_MAP_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// 카카오맵 글로벌 타입
declare namespace kakao {
  namespace maps {
    class Map {
      constructor(container: HTMLElement, options: MapOptions);
      setCenter(latlng: LatLng): void;
      setLevel(level: number): void;
      getCenter(): LatLng;
      getLevel(): number;
      panTo(latlng: LatLng): void;
    }
    class LatLng {
      constructor(lat: number, lng: number);
      getLat(): number;
      getLng(): number;
    }
    class Marker {
      constructor(options: MarkerOptions);
      setMap(map: Map | null): void;
      getPosition(): LatLng;
    }
    class InfoWindow {
      constructor(options: InfoWindowOptions);
      open(map: Map, marker: Marker): void;
      close(): void;
    }
    class CustomOverlay {
      constructor(options: CustomOverlayOptions);
      setMap(map: Map | null): void;
    }
    class MarkerImage {
      constructor(src: string, size: Size, options?: { offset?: Point });
    }
    class Size {
      constructor(width: number, height: number);
    }
    class Point {
      constructor(x: number, y: number);
    }
    interface MapOptions {
      center: LatLng;
      level: number;
    }
    interface MarkerOptions {
      position: LatLng;
      map?: Map;
      image?: MarkerImage;
    }
    interface InfoWindowOptions {
      content: string;
      removable?: boolean;
    }
    interface CustomOverlayOptions {
      position: LatLng;
      content: string | HTMLElement;
      yAnchor?: number;
      map?: Map;
    }
    namespace event {
      function addListener(
        target: Marker | Map,
        type: string,
        handler: () => void,
      ): void;
    }
    namespace services {
      class Geocoder {
        addressSearch(
          addr: string,
          callback: (result: GeocoderResult[], status: Status) => void,
        ): void;
        coord2Address(
          lng: number,
          lat: number,
          callback: (result: Coord2AddressResult[], status: Status) => void,
        ): void;
        coord2RegionCode(
          lng: number,
          lat: number,
          callback: (result: RegionCodeResult[], status: Status) => void,
        ): void;
      }
      interface GeocoderResult {
        x: string;
        y: string;
        address_name: string;
      }
      interface Coord2AddressResult {
        address: { address_name: string };
        road_address: { address_name: string } | null;
      }
      interface RegionCodeResult {
        region_1depth_name: string;
        region_2depth_name: string;
        region_3depth_name: string;
        code: string;
      }
      enum Status {
        OK = "OK",
        ZERO_RESULT = "ZERO_RESULT",
        ERROR = "ERROR",
      }
    }
  }
}
