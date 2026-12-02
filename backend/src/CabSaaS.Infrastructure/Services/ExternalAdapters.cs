using System.Text.Json;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Enums;
using CabSaaS.Domain.Services;

namespace CabSaaS.Infrastructure.Services;

public class OsrmRoutingProvider(HttpClient httpClient) : IRoutingProvider
{
    public async Task<RouteQuoteResult> GetRouteAsync(double originLat, double originLng, double destLat, double destLng, CancellationToken ct = default)
    {
        try
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            cts.CancelAfter(TimeSpan.FromMilliseconds(2200));

            var url = $"https://router.project-osrm.org/route/v1/driving/{originLng},{originLat};{destLng},{destLat}?overview=full&geometries=geojson";
            using var res = await httpClient.GetAsync(url, cts.Token);
            if (res.IsSuccessStatusCode)
            {
                var json = await res.Content.ReadAsStringAsync(cts.Token);
                using var doc = JsonDocument.Parse(json);
                var routes = doc.RootElement.GetProperty("routes");
                if (routes.GetArrayLength() > 0)
                {
                    var first = routes[0];
                    var distKm = Math.Round(first.GetProperty("distance").GetDouble() / 1000.0, 2);
                    var durMin = Math.Max(4, (int)Math.Round(first.GetProperty("duration").GetDouble() / 60.0));
                    var coords = first.GetProperty("geometry").GetProperty("coordinates");
                    var points = new List<double[]>();
                    foreach (var pt in coords.EnumerateArray())
                    {
                        // GeoJSON is [lng, lat], Leaflet uses [lat, lng]
                        points.Add([pt[1].GetDouble(), pt[0].GetDouble()]);
                    }
                    return new RouteQuoteResult(distKm, durMin, points, "OSRM");
                }
            }
        }
        catch
        {
            // Fallback cleanly if offline/sandboxed or OSRM unavailable
        }

        var fallbackKm = Math.Max(1.2, FareCalculationService.CalculateHaversineKm(originLat, originLng, destLat, destLng));
        var fallbackMin = Math.Max(5, (int)Math.Round(fallbackKm * 2.4));

        // Build smooth 9-point curved polyline between origin and destination
        var poly = new List<double[]>();
        const int steps = 8;
        for (var i = 0; i <= steps; i++)
        {
            var t = i / (double)steps;
            var curveOffset = Math.Sin(t * Math.PI) * 0.004;
            var lat = originLat + (destLat - originLat) * t + curveOffset;
            var lng = originLng + (destLng - originLng) * t - curveOffset * 0.6;
            poly.Add([Math.Round(lat, 6), Math.Round(lng, 6)]);
        }

        return new RouteQuoteResult(fallbackKm, fallbackMin, poly, "EstimatedGrid");
    }
}

public class SimulatedPaymentGateway : IPaymentGateway
{
    public string ProviderName => "SimulatedGateway";

    public Task<PaymentCaptureResult> ChargeAsync(decimal amount, string currencyCode, PaymentMethod method, string reference, CancellationToken ct = default)
    {
        var txnId = $"TXN-{method.ToString().ToUpperInvariant()}-{Guid.NewGuid().ToString("N")[..10].ToUpperInvariant()}";
        return Task.FromResult(new PaymentCaptureResult(true, ProviderName, txnId));
    }
}
