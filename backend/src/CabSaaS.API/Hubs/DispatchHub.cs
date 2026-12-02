using CabSaaS.Application.Common.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace CabSaaS.API.Hubs;

public class DispatchHub : Hub
{
    public async Task JoinTenantRoom(string tenantId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"tenant:{tenantId}");
    }

    public async Task JoinRideRoom(string rideId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"ride:{rideId}");
    }
}

public class SignalRNotificationService(IHubContext<DispatchHub> hubContext) : IRideNotificationService
{
    public async Task NotifyRideCreatedAsync(Guid tenantId, object rideSummary, CancellationToken ct = default)
    {
        await hubContext.Clients.Group($"tenant:{tenantId}").SendAsync("RideCreated", rideSummary, ct);
    }

    public async Task NotifyRideUpdatedAsync(Guid tenantId, Guid rideId, Guid passengerId, Guid? driverUserId, object rideSummary, CancellationToken ct = default)
    {
        await hubContext.Clients.Group($"tenant:{tenantId}").SendAsync("RideUpdated", rideSummary, ct);
        await hubContext.Clients.Group($"ride:{rideId}").SendAsync("RideUpdated", rideSummary, ct);
    }

    public async Task NotifyDriverLocationAsync(Guid tenantId, Guid driverId, Guid? activeRideId, double lat, double lng, double heading, CancellationToken ct = default)
    {
        var payload = new { driverId, activeRideId, lat, lng, heading, timestampUtc = DateTime.UtcNow };
        await hubContext.Clients.Group($"tenant:{tenantId}").SendAsync("DriverLocationUpdated", payload, ct);
        if (activeRideId.HasValue)
        {
            await hubContext.Clients.Group($"ride:{activeRideId.Value}").SendAsync("DriverLocationUpdated", payload, ct);
        }
    }
}
