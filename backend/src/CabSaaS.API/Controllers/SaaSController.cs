using CabSaaS.Application.Features.SaaS;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CabSaaS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SaaSController(IMediator mediator) : ControllerBase
{
    [HttpGet("plans")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPlans(CancellationToken ct)
        => Ok(await mediator.Send(new GetSubscriptionPlansQuery(), ct));

    [HttpPost("onboard")]
    [AllowAnonymous]
    public async Task<IActionResult> OnboardTenant([FromBody] OnboardTenantCommand command, CancellationToken ct)
        => Ok(await mediator.Send(command, ct));

    [HttpGet("overview")]
    [Authorize(Roles = "PlatformSuperAdmin")]
    public async Task<IActionResult> GetPlatformOverview(CancellationToken ct)
        => Ok(await mediator.Send(new GetPlatformOverviewQuery(), ct));
}
