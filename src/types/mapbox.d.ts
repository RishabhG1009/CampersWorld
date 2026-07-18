declare module "@mapbox/mapbox-sdk/services/geocoding" {
  interface GeocodeRequest {
    query: string;
    limit?: number;
  }
  interface GeocodeResponse {
    body: {
      features: Array<{
        geometry: { type: string; coordinates: [number, number] };
        [key: string]: any;
      }>;
    };
  }
  interface GeocodeService {
    forwardGeocode(req: GeocodeRequest): { send(): Promise<GeocodeResponse> };
  }
  function geocoding(config: { accessToken: string }): GeocodeService;
  export default geocoding;
}
