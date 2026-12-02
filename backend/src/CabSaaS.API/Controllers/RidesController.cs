using CabSaaS.Application.Features.Rides;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CabSaaS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RidesController(IMediator mediator) : ControllerBase
{
    [HttpPost("quotes")]
    [AllowAnonymous]
    public async Task<IActionResult> GetQuotes([FromBody] GetFareQuotesQuery query, CancellationToken ct)
        => Ok(await mediator.Send(query, ct));

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> RequestRide([FromBody] RequestRideCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("my")]
    [Authorize]
    public async Task<IActionResult> GetMyRides([FromQuery] bool activeOnly = false, CancellationToken ct = default)
        => Ok(await mediator.Send(new GetMyRidesQuery(activeOnly), ct));

    [HttpGet("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetRide(Guid id, CancellationToken ct)
        => Ok(await mediator.Send(new GetRideByIdQuery(id), ct));

    [HttpPost("{id:guid}/assign")]
    [Authorize]
    public async Task<IActionResult> AssignDriver(Guid id, [FromBody] AssignDriverBody? body, CancellationToken ct)
        => Ok(await mediator.Send(new AssignDriverCommand(id, body?.DriverProfileId), ct));

    [HttpPut("{id:guid}/status")]
    [Authorize]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateRideStatusBody body, CancellationToken ct)
        => Ok(await mediator.Send(new UpdateRideStatusCommand(id, body.NewStatus, body.StartOtp, body.Reason), ct));

    [HttpPost("{id:guid}/rate")]
    [Authorize]
    public async Task<IActionResult> RateRide(Guid id, [FromBody] RateRideBody body, CancellationToken ct)
        => Ok(await mediator.Send(new RateRideCommand(id, body.Rating, body.Feedback), ct));

    public record AssignDriverBody(Guid? DriverProfileId);
    public record UpdateRideStatusBody(Domain.Enums.RideStatus NewStatus, string? StartOtp, string? Reason);
    public record RateRideBody(int Rating, string? Feedback);
}
