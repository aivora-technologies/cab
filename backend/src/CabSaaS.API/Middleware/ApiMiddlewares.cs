using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Exceptions;
using CabSaaS.Infrastructure.Persistence;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.API.Middleware;

public class TenantResolutionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, ITenantContext tenantContext, AppDbContext db)
    {
        var claimTenant = context.User.FindFirst("tenant_id")?.Value;
        if (Guid.TryParse(claimTenant, out var tid))
        {
            tenantContext.SetTenant(tid);
        }
        else if (context.Request.Headers.TryGetValue("X-Tenant-Id", out var hdrId) && Guid.TryParse(hdrId, out var parsedHdrId))
        {
            tenantContext.SetTenant(parsedHdrId);
        }
        else if (context.Request.Headers.TryGetValue("X-Tenant-Slug", out var slugHdr) && !string.IsNullOrWhiteSpace(slugHdr))
        {
            var slug = slugHdr.ToString().Trim().ToLowerInvariant();
            tenantContext.SetTenant(null, slug, bypassFilter: true);
            var tenant = await db.Tenants.AsNoTracking().FirstOrDefaultAsync(t => t.Slug == slug);
            if (tenant is not null)
            {
                tenantContext.SetTenant(tenant.Id, tenant.Slug, bypassFilter: false);
            }
        }

        await next(context);
    }
}

public class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (ValidationException vex)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(new ValidationProblemDetails(
                vex.Errors.GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(x => x.ErrorMessage).ToArray()))
            {
                Title = "Validation Failed",
                Status = StatusCodes.Status400BadRequest
            });
        }
        catch (DomainException dex)
        {
            context.Response.StatusCode = dex.StatusCode;
            await context.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Title = dex.Code,
                Detail = dex.Message,
                Status = dex.StatusCode
            });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}", context.Request.Method, context.Request.Path);
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            await context.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Title = "INTERNAL_ERROR",
                Detail = "An unexpected server error occurred.",
                Status = StatusCodes.Status500InternalServerError
            });
        }
    }
}
