using CabSaaS.Infrastructure.Persistence;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace CabSaaS.Infrastructure.Persistence;

public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        optionsBuilder.UseSqlServer("Server=(localdb)\\mssqllocaldb;Database=CabSaaSDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True");
        return new AppDbContext(optionsBuilder.Options, new DesignTenantContext(), new DesignCurrentUserService());
    }

    private sealed class DesignTenantContext : ITenantContext
    {
        public Guid? TenantId => null;
        public string? TenantSlug => null;
        public bool BypassTenantFilter => true;
        public void SetTenant(Guid? tenantId, string? slug = null, bool bypassFilter = false) { }
    }

    private sealed class DesignCurrentUserService : ICurrentUserService
    {
        public Guid? UserId => null;
        public Guid? TenantId => null;
        public UserRole? Role => null;
        public string? Email => "ef-design";
        public bool IsAuthenticated => false;
        public IReadOnlyCollection<string> Permissions => [];
    }
}
