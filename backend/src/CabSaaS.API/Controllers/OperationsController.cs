using CabSaaS.Application.Features.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CabSaaS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OperationsController(IMediator mediator) : ControllerBase
{
    [HttpPost("driver/online")]
    public async Task<IActionResult> ToggleDriverOnline([FromBody] ToggleDriverOnlineCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpPost("driver/location")]
    public async Task<IActionResult> UpdateDriverLocation([FromBody] UpdateDriverLocationCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("driver/dashboard")]
    public async Task<IActionResult> GetDriverDashboard(CancellationToken ct)
        => Ok(await mediator.Send(new GetDriverDashboardQuery(), ct));

    [HttpGet("drivers")]
    public async Task<IActionResult> GetDrivers(CancellationToken ct)
        => Ok(await mediator.Send(new GetDriversQuery(), ct));

    [HttpPost("drivers")]
    public async Task<IActionResult> CreateDriver([FromBody] CreateDriverCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("vehicles")]
    public async Task<IActionResult> GetVehicles(CancellationToken ct)
        => Ok(await mediator.Send(new GetVehiclesQuery(), ct));

    [HttpPost("vehicles")]
    public async Task<IActionResult> CreateVehicle([FromBody] CreateVehicleCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("dispatch-board")]
    public async Task<IActionResult> GetDispatchBoard(CancellationToken ct)
        => Ok(await mediator.Send(new GetLiveDispatchBoardQuery(), ct));

    [HttpGet("pricing-rules")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPricingRules(CancellationToken ct)
        => Ok(await mediator.Send(new GetPricingRulesQuery(), ct));

    [HttpPost("pricing-rules")]
    public async Task<IActionResult> UpsertPricingRule([FromBody] UpsertPricingRuleCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("promos")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPromos(CancellationToken ct)
        => Ok(await mediator.Send(new GetPromoCodesQuery(), ct));

    [HttpPost("promos")]
    public async Task<IActionResult> CreatePromo([FromBody] CreatePromoCodeCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("cities")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCities(CancellationToken ct)
        => Ok(await mediator.Send(new GetServiceCitiesQuery(), ct));

    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs(CancellationToken ct)
        => Ok(await mediator.Send(new GetAuditLogsQuery(), ct));
}
