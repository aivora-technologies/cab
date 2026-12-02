using CabSaaS.Domain.Enums;

namespace CabSaaS.Application.Common.Security;

public static class Permissions
{
    public const string PlatformManageTenants = "platform.tenants.manage";
    public const string TenantBrandingEdit = "tenant.branding.edit";
    public const string TenantPricingManage = "tenant.pricing.manage";
    public const string TenantReportsView = "tenant.reports.view";
    public const string DispatchView = "dispatch.view";
    public const string DispatchAssign = "dispatch.assign";
    public const string FleetManage = "fleet.manage";
    public const string DriverManage = "drivers.manage";
    public const string DriverOperate = "driver.operate";
    public const string RideBook = "ride.book";
    public const string CorporateApprove = "corporate.approve";

    public static IReadOnlyList<string> ForRole(UserRole role) => role switch
    {
        UserRole.PlatformSuperAdmin =>
        [
            PlatformManageTenants, TenantBrandingEdit, TenantPricingManage, TenantReportsView,
            DispatchView, DispatchAssign, FleetManage, DriverManage, RideBook
        ],
        UserRole.TenantAdmin =>
        [
            TenantBrandingEdit, TenantPricingManage, TenantReportsView,
            DispatchView, DispatchAssign, FleetManage, DriverManage, RideBook
        ],
        UserRole.Dispatcher => [DispatchView, DispatchAssign, DriverManage, TenantReportsView],
        UserRole.FleetOwner => [FleetManage, DriverManage, TenantReportsView],
        UserRole.Driver => [DriverOperate],
        UserRole.CorporateManager => [RideBook, CorporateApprove, TenantReportsView],
        _ => [RideBook]
    };
}
