using AgriTrace.Domain.Enums;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.API.Controllers;

[ApiController]
[AllowAnonymous]
public sealed class GeographyController(AgriTraceDbContext db) : ControllerBase
{
    [HttpGet("api/regions")]
    public async Task<IActionResult> GetRegions(CancellationToken ct)
    {
        var regions = await db.Regions
            .AsNoTracking()
            .OrderBy(r => r.Id)
            .Select(r => new { r.Id, Code = r.Code.ToString(), r.Name })
            .ToListAsync(ct);
        return Ok(regions);
    }

    [HttpGet("api/provinces")]
    public async Task<IActionResult> GetProvinces([FromQuery] int? regionId, CancellationToken ct)
    {
        var query = db.Provinces.AsNoTracking();
        if (regionId.HasValue)
        {
            query = query.Where(p => p.RegionId == regionId.Value);
        }
        var provinces = await query
            .OrderBy(p => p.Name)
            .Select(p => new { p.Id, p.RegionId, p.Code, p.Name })
            .ToListAsync(ct);
        return Ok(provinces);
    }

    [HttpGet("api/certifications")]
    public async Task<IActionResult> GetCertifications(CancellationToken ct)
    {
        var certs = await db.Certifications
            .AsNoTracking()
            .OrderBy(c => c.Id)
            .Select(c => new { c.Id, Type = c.Type.ToString(), c.Name, c.IssuingAuthority })
            .ToListAsync(ct);
        return Ok(certs);
    }

    [HttpGet("api/cooperatives")]
    public async Task<IActionResult> GetApprovedCooperatives(
        [FromQuery] int? regionId, [FromQuery] int? provinceId, CancellationToken ct)
    {
        var query =
            from c in db.Cooperatives.AsNoTracking()
            join p in db.Provinces.AsNoTracking() on c.ProvinceId equals p.Id
            where c.Status == VerificationStatus.Approved
            select new { Coop = c, Province = p };
        if (regionId.HasValue)
        {
            query = query.Where(x => x.Province.RegionId == regionId.Value);
        }
        if (provinceId.HasValue)
        {
            query = query.Where(x => x.Coop.ProvinceId == provinceId.Value);
        }
        var list = await query
            .OrderBy(x => x.Coop.Name)
            .Select(x => new
            {
                x.Coop.Id,
                x.Coop.Name,
                x.Coop.TaxCode,
                x.Coop.Address,
                x.Coop.ProvinceId,
                ProvinceName = x.Province.Name,
                x.Province.RegionId
            })
            .ToListAsync(ct);
        return Ok(list);
    }
}