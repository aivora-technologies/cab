using CabSaaS.Application.Features.Tenants;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CabSaaS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TenantsController(IMediator mediator) : ControllerBase
{
    [HttpGet("branding")]
    [AllowAnonymous]
    public async Task<IActionResult> GetBranding([FromQuery] string? slug, [FromQuery] string? host, CancellationToken ct)
        => Ok(await mediator.Send(new GetPublicTenantBrandingQuery(slug, host ?? Request.Host.Host), ct));

    [HttpPut("branding")]
    [Authorize]
    public async Task<IActionResult> UpdateBranding([FromBody] UpdateTenantBrandingCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("analytics")]
    [Authorize]
    public async Task<IActionResult> GetAnalytics(CancellationToken ct)
        => Ok(await mediator.Send(new GetTenantAnalyticsQuery(), ct));
}
