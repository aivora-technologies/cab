using System.Linq.Expressions;
using CabSaaS.Application.Common.Interfaces;
using CabSaaS.Domain.Common;
using CabSaaS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CabSaaS.Infrastructure.Persistence;

public class AppDbContext(
    DbContextOptions<AppDbContext> options,
    ITenantContext tenantContext,
    ICurrentUserService currentUser)
    : DbContext(options), IApplicationDbContext
{
    private readonly ITenantContext _tenantContext = tenantContext;
    private readonly ICurrentUserService _currentUser = currentUser;

    public DbSet<SubscriptionPlan> SubscriptionPlans => Set<SubscriptionPlan>();
    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<OtpCode> OtpCodes => Set<OtpCode>();
    public DbSet<ServiceCity> ServiceCities => Set<ServiceCity>();
    public DbSet<ServiceZone> ServiceZones => Set<ServiceZone>();
    public DbSet<PricingRule> PricingRules => Set<PricingRule>();
    public DbSet<FleetOwnerProfile> FleetOwnerProfiles => Set<FleetOwnerProfile>();
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();
    public DbSet<DriverProfile> DriverProfiles => Set<DriverProfile>();
    public DbSet<CorporateAccount> CorporateAccounts => Set<CorporateAccount>();
    public DbSet<PromoCode> PromoCodes => Set<PromoCode>();
    public DbSet<RideBooking> RideBookings => Set<RideBooking>();
    public DbSet<RideStatusHistory> RideStatusHistories => Set<RideStatusHistory>();
    public DbSet<PaymentTransaction> PaymentTransactions => Set<PaymentTransaction>();
    public DbSet<DriverEarningLedger> DriverEarningLedgers => Set<DriverEarningLedger>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    // Helper properties referenced in EF Core dynamic query filters
    public Guid? CurrentTenantId => _tenantContext.TenantId;
    public bool BypassTenantFilter => _tenantContext.BypassTenantFilter;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure global soft-delete & multi-tenant isolation filters
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            var clr = entityType.ClrType;
            var isSoft = typeof(ISoftDeletable).IsAssignableFrom(clr);
            var isTenant = typeof(ITenantScoped).IsAssignableFrom(clr);

            if (!isSoft && !isTenant) continue;

            var param = Expression.Parameter(clr, "e");
            Expression? combined = null;

            if (isSoft)
            {
                var prop = Expression.Property(param, nameof(ISoftDeletable.IsDeleted));
                combined = Expression.Equal(prop, Expression.Constant(false));
            }

            if (isTenant)
            {
                var ctxExpr = Expression.Constant(this);
                var bypassProp = Expression.Property(ctxExpr, nameof(BypassTenantFilter));
                var curTenantProp = Expression.Property(ctxExpr, nameof(CurrentTenantId));
                var eTenantProp = Expression.Property(param, nameof(ITenantScoped.TenantId));

                var nullTenant = Expression.Equal(curTenantProp, Expression.Constant(null, typeof(Guid?)));
                var equalTenant = Expression.Equal(
                    Expression.Convert(eTenantProp, typeof(Guid?)),
                    curTenantProp);

                var tenantExpr = Expression.OrElse(bypassProp, Expression.OrElse(nullTenant, equalTenant));
                combined = combined is null ? tenantExpr : Expression.AndAlso(combined, tenantExpr);
            }

            if (combined is not null)
            {
                modelBuilder.Entity(clr).HasQueryFilter(Expression.Lambda(combined, param));
            }
        }

        // Precision & Indexes
        foreach (var prop in modelBuilder.Model.GetEntityTypes()
                     .SelectMany(t => t.GetProperties())
                     .Where(p => p.ClrType == typeof(decimal) || p.ClrType == typeof(decimal?)))
        {
            prop.SetColumnType("decimal(18,2)");
        }

        modelBuilder.Entity<Tenant>(b =>
        {
            b.HasIndex(x => x.Slug).IsUnique();
            b.HasIndex(x => x.CustomDomain).IsUnique().HasFilter("[CustomDomain] IS NOT NULL");
            b.HasOne(x => x.SubscriptionPlan).WithMany().HasForeignKey(x => x.SubscriptionPlanId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<User>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.Email }).IsUnique();
            b.HasOne(x => x.Tenant).WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<RefreshToken>(b =>
        {
            b.HasIndex(x => x.TokenHash).IsUnique();
            b.HasOne(x => x.User).WithMany(u => u.RefreshTokens).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ServiceZone>(b =>
        {
            b.HasOne(x => x.ServiceCity).WithMany(c => c.Zones).HasForeignKey(x => x.ServiceCityId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PricingRule>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.RideCategory, x.VehicleType });
            b.HasOne(x => x.ServiceCity).WithMany().HasForeignKey(x => x.ServiceCityId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<FleetOwnerProfile>(b =>
        {
            b.HasOne(x => x.User).WithOne(u => u.FleetOwnerProfile).HasForeignKey<FleetOwnerProfile>(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Vehicle>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.PlateNumber }).IsUnique();
            b.HasOne(x => x.FleetOwner).WithMany(f => f.Vehicles).HasForeignKey(x => x.FleetOwnerId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<DriverProfile>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.Status });
            b.HasOne(x => x.User).WithOne(u => u.DriverProfile).HasForeignKey<DriverProfile>(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.FleetOwner).WithMany(f => f.Drivers).HasForeignKey(x => x.FleetOwnerId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.AssignedVehicle).WithMany().HasForeignKey(x => x.AssignedVehicleId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<PromoCode>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
        });

        modelBuilder.Entity<RideBooking>(b =>
        {
            b.HasIndex(x => x.BookingReference).IsUnique();
            b.HasIndex(x => new { x.TenantId, x.Status, x.RequestedAtUtc });
            b.HasOne(x => x.Passenger).WithMany().HasForeignKey(x => x.PassengerId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.Driver).WithMany().HasForeignKey(x => x.DriverId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.Vehicle).WithMany().HasForeignKey(x => x.VehicleId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.CorporateAccount).WithMany().HasForeignKey(x => x.CorporateAccountId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(x => x.ServiceCity).WithMany().HasForeignKey(x => x.ServiceCityId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<RideStatusHistory>(b =>
        {
            b.HasOne(x => x.RideBooking).WithMany(r => r.StatusHistory).HasForeignKey(x => x.RideBookingId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PaymentTransaction>(b =>
        {
            b.HasOne(x => x.RideBooking).WithMany(r => r.Payments).HasForeignKey(x => x.RideBookingId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DriverEarningLedger>(b =>
        {
            b.HasIndex(x => new { x.TenantId, x.DriverId, x.CreatedAtUtc });
            b.HasOne(x => x.Driver).WithMany().HasForeignKey(x => x.DriverId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var actor = _currentUser.Email ?? "system";

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
                entry.Entity.CreatedBy ??= actor;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
                entry.Entity.UpdatedBy = actor;
            }
            else if (entry.State == EntityState.Deleted)
            {
                entry.State = EntityState.Modified;
                entry.Entity.IsDeleted = true;
                entry.Entity.DeletedAtUtc = now;
            }
        }

        foreach (var entry in ChangeTracker.Entries<ITenantScoped>())
        {
            if (entry.State == EntityState.Added && entry.Entity.TenantId == Guid.Empty && _tenantContext.TenantId.HasValue)
            {
                entry.Entity.TenantId = _tenantContext.TenantId.Value;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
