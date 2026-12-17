using System.Text.Json;
using AgriTrace.Application.Commerce;
using AgriTrace.Domain.Enums;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/catalog/products")]
[AllowAnonymous]
public sealed class CatalogController(AgriTraceDbContext db, TimeProvider clock) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<CatalogProductDto>>> Search([FromQuery] ProductCatalogQuery q, CancellationToken ct)
    {
        var page = Math.Max(1, q.Page);
        var pageSize = Math.Clamp(q.PageSize, 1, 50);
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);

        // Chỉ lấy sản phẩm đang bật, thuộc HTX đã Approved và có lô Harvested còn hàng & còn hạn
        var baseQuery =
            from p in db.Products.AsNoTracking()
            join c in db.Cooperatives.AsNoTracking() on p.CooperativeId equals c.Id
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            where p.IsActive && c.Status == VerificationStatus.Approved
                && db.HarvestBatches.Any(b => b.ProductId == p.Id
                && b.Status == BatchStatus.Harvested 
                && b.AvailableQuantity > 0
                && b.ExpiryDate >= today)
                && db.CooperativeCertifications.Any(cc => cc.CooperativeId == c.Id
                && cc.Status == VerificationStatus.Approved
                && cc.ExpiryDate >= today)
            select new { Product = p, Coop = c, Province = pr, Region = r };

        if (q.RegionId.HasValue)
        {
            baseQuery = baseQuery.Where(x => x.Region.Id == q.RegionId.Value);
        }
        if (q.ProvinceId.HasValue)
        {
            baseQuery = baseQuery.Where(x => x.Province.Id == q.ProvinceId.Value);
        }
        if (q.CooperativeId.HasValue)
        {
            baseQuery = baseQuery.Where(x => x.Coop.Id == q.CooperativeId.Value);
        }
        if (q.MinPrice.HasValue)
        {
            baseQuery = baseQuery.Where(x => x.Product.BasePrice >= q.MinPrice.Value);
        }
        if (q.MaxPrice.HasValue)
        {
            baseQuery = baseQuery.Where(x => x.Product.BasePrice <= q.MaxPrice.Value);
        }
        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var term = q.Search.Trim().ToLower();
            baseQuery = baseQuery.Where(x =>
                x.Product.Name.ToLower().Contains(term) || x.Product.Category.ToLower().Contains(term));
        }
        if (q.CertType.HasValue)
        {
            var certType = q.CertType.Value;
            baseQuery = baseQuery.Where(x =>
                db.CooperativeCertifications.Any(cc =>
                    cc.CooperativeId == x.Coop.Id
                    && cc.Status == VerificationStatus.Approved
                    && cc.ExpiryDate >= today
                    && db.Certifications.Any(cert => cert.Id == cc.CertificationId && cert.Type == certType)));
        }

        var total = await baseQuery.CountAsync(ct);
        var pageRows = await baseQuery
            .OrderBy(x => x.Product.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var productIds = pageRows.Select(x => x.Product.Id).ToList();
        var coopIds = pageRows.Select(x => x.Coop.Id).Distinct().ToList();

        var batchAgg = await db.HarvestBatches.AsNoTracking()
            .Where(b => productIds.Contains(b.ProductId) && b.Status == BatchStatus.Harvested && b.AvailableQuantity > 0 && b.ExpiryDate >= today)
            .GroupBy(b => b.ProductId)
            .Select(g => new { ProductId = g.Key, MinPrice = g.Min(b => b.UnitPrice), TotalQty = g.Sum(b => b.AvailableQuantity) })
            .ToDictionaryAsync(x => x.ProductId, ct);

        var certMap = (await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where coopIds.Contains(cc.CooperativeId) && cc.Status == VerificationStatus.Approved && cc.ExpiryDate >= today
            select new { cc.CooperativeId, cert.Name }
        ).ToListAsync(ct)).GroupBy(x => x.CooperativeId).ToDictionary(g => g.Key, g => (IReadOnlyList<string>)g.Select(x => x.Name).Distinct().ToList());

        var reviewAgg = await db.Reviews.AsNoTracking()
            .Where(r => productIds.Contains(r.ProductId))
            .GroupBy(r => r.ProductId)
            .Select(g => new { ProductId = g.Key, Avg = g.Average(r => (double)r.Rating), Count = g.Count() })
            .ToDictionaryAsync(x => x.ProductId, ct);

        var items = pageRows.Select(x =>
        {
            batchAgg.TryGetValue(x.Product.Id, out var b);
            certMap.TryGetValue(x.Coop.Id, out var certs);
            reviewAgg.TryGetValue(x.Product.Id, out var rev);
            return new CatalogProductDto(
                x.Product.Id, x.Product.Name, x.Product.Category, x.Product.Unit,
                b?.MinPrice ?? x.Product.BasePrice, b?.TotalQty ?? 0m,
                x.Coop.Id, x.Coop.Name, x.Province.Id, x.Province.Name, x.Region.Id, x.Region.Name,
                certs ?? [], rev is not null ? Math.Round(rev.Avg, 1) : 0, rev?.Count ?? 0,
                ExtractPrimaryImageUrl(x.Product.MetadataJson));
        }).ToList();

        return Ok(new PagedResult<CatalogProductDto>(items, page, pageSize, total));
    }

    [HttpGet("{productId:guid}")]
    public async Task<ActionResult<ProductDetailDto>> GetDetail(Guid productId, CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);
        var info = await (
            from p in db.Products.AsNoTracking()
            join c in db.Cooperatives.AsNoTracking() on p.CooperativeId equals c.Id
            join pr in db.Provinces.AsNoTracking() on c.ProvinceId equals pr.Id
            join r in db.Regions.AsNoTracking() on pr.RegionId equals r.Id
            where p.Id == productId && p.IsActive && c.Status == VerificationStatus.Approved
            select new { Product = p, Coop = c, Province = pr, Region = r }
        ).FirstOrDefaultAsync(ct) ?? throw new NotFoundException(nameof(Domain.Entities.Product), productId);

        var certs = await (
            from cc in db.CooperativeCertifications.AsNoTracking()
            join cert in db.Certifications.AsNoTracking() on cc.CertificationId equals cert.Id
            where cc.CooperativeId == info.Coop.Id && cc.Status == VerificationStatus.Approved && cc.ExpiryDate >= today
            select $"{cert.Name} ({cc.CertificateNumber})"
        ).ToListAsync(ct);

        var batches = await (
            from b in db.HarvestBatches.AsNoTracking()
            join q in db.QrStamps.AsNoTracking() on b.Id equals q.BatchId into qrGroup
            from qr in qrGroup.DefaultIfEmpty()
            where b.ProductId == productId && b.Status == BatchStatus.Harvested && b.AvailableQuantity > 0 && b.ExpiryDate >= today
            orderby b.ExpiryDate
            select new SellableBatchDto(b.Id, b.BatchCode, b.AvailableQuantity, b.UnitPrice, b.HarvestedAt, b.ExpiryDate, qr != null ? qr.SignedPayload : null)
        ).ToListAsync(ct);

        var reviews = await db.Reviews.AsNoTracking().Where(r => r.ProductId == productId).Select(r => r.Rating).ToListAsync(ct);
        var avg = reviews.Count > 0 ? Math.Round(reviews.Average(), 1) : 0;

        return Ok(new ProductDetailDto(
            info.Product.Id, info.Product.Name, info.Product.Category, info.Product.Description,
            info.Product.Unit, info.Product.BasePrice, info.Product.MetadataJson,
            info.Coop.Id, info.Coop.Name, info.Province.Name, info.Region.Name,
            certs, batches, avg, reviews.Count));
    }

    private static string? ExtractPrimaryImageUrl(string? metadataJson)
    {
        if (string.IsNullOrWhiteSpace(metadataJson)) return null;
        try
        {
            using var doc = JsonDocument.Parse(metadataJson);
            if (doc.RootElement.ValueKind != JsonValueKind.Object) return null;

            if (doc.RootElement.TryGetProperty("imageUrls", out var urlsProp) &&
                urlsProp.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in urlsProp.EnumerateArray())
                {
                    if (item.ValueKind == JsonValueKind.String)
                    {
                        var val = item.GetString()?.Trim();
                        if (!string.IsNullOrWhiteSpace(val)) return val;
                    }
                }
            }

            if (doc.RootElement.TryGetProperty("imageUrl", out var urlProp) &&
                urlProp.ValueKind == JsonValueKind.String)
            {
                var val = urlProp.GetString()?.Trim();
                if (!string.IsNullOrWhiteSpace(val)) return val;
            }
        }
        catch
        {
            // Ignore malformed JSON metadata
        }
        return null;
    }
}