using AgriTrace.Application.Cooperatives;
using AgriTrace.Domain.Entities;
using AgriTrace.Domain.Exceptions;
using AgriTrace.Domain.Interfaces;
using AgriTrace.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Infrastructure.Services;

public sealed class CooperativeService(
    AgriTraceDbContext db,
    ICooperativeRepository coopRepo,
    IUnitOfWork uow,
    TimeProvider clock) : ICooperativeService
{
    public async Task<CooperativeDto> RegisterAsync(Guid ownerUserId, CreateCooperativeRequest req, CancellationToken ct = default)
    {
        if (!await db.Provinces.AnyAsync(p => p.Id == req.ProvinceId, ct))
        {
            throw new NotFoundException(nameof(Province), req.ProvinceId);
        }
        if (await coopRepo.ExistsByTaxCodeAsync(req.TaxCode, ct))
        {
            throw new ConflictException($"Tax code '{req.TaxCode}' is already registered.", "TAX_CODE_EXISTS");
        }
        var coop = Cooperative.Create(ownerUserId, req.ProvinceId, req.Name, req.TaxCode, req.Address, clock.GetUtcNow());
        await coopRepo.AddAsync(coop, ct);
        await uow.SaveChangesAsync(ct);
        return MapCoop(coop);
    }
    public async Task<IReadOnlyList<CooperativeDto>> GetMineAsync(Guid ownerUserId, CancellationToken ct = default) =>
        await db.Cooperatives
            .AsNoTracking()
            .Where(c => c.OwnerUserId == ownerUserId)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new CooperativeDto(
                c.Id, c.OwnerUserId, c.ProvinceId, c.Name, c.TaxCode,
                c.Address, c.Status.ToString(), c.RejectionReason, c.CreatedAt))
            .ToListAsync(ct);
    public async Task<CooperativeDto> UpdateAsync(Guid ownerUserId, Guid cooperativeId, UpdateCooperativeRequest req, CancellationToken ct = default)
    {
        var coop = await coopRepo.GetByIdAsync(cooperativeId, ct)
            ?? throw new NotFoundException(nameof(Cooperative), cooperativeId);

        // Chống IDOR: chỉ đúng chủ HTX mới được sửa hồ sơ
        if (coop.OwnerUserId != ownerUserId)
        {
            throw new UnauthorizedAccessException("You do not own this cooperative.");
        }
        if (!await db.Provinces.AnyAsync(p => p.Id == req.ProvinceId, ct))
        {
            throw new NotFoundException(nameof(Province), req.ProvinceId);
        }
        coop.UpdateProfile(req.ProvinceId, req.Name, req.Address);
        coopRepo.Update(coop);
        await uow.SaveChangesAsync(ct);
        return MapCoop(coop);
    }
    public async Task<CooperativeCertificationDto> SubmitCertificationAsync(
        Guid ownerUserId, Guid cooperativeId, SubmitCertificationRequest req, CancellationToken ct = default)
    {
        var coop = await coopRepo.GetByIdAsync(cooperativeId, ct)
            ?? throw new NotFoundException(nameof(Cooperative), cooperativeId);

        // Chống IDOR: chặn HTX khác nộp chứng nhận giả vào HTX này
        if (coop.OwnerUserId != ownerUserId)
        {
            throw new UnauthorizedAccessException("You do not own this cooperative.");
        }
        if (!await db.Certifications.AnyAsync(c => c.Id == req.CertificationId, ct))
        {
            throw new NotFoundException(nameof(Certification), req.CertificationId);
        }

        var normalizedNum = req.CertificateNumber.Trim().ToUpperInvariant();
        if (await db.CooperativeCertifications.AnyAsync(c => c.CertificateNumber == normalizedNum, ct))
        {
            throw new ConflictException($"Certificate number '{normalizedNum}' already exists.", "CERT_NUMBER_EXISTS");
        }
        var cert = CooperativeCertification.Create(
            cooperativeId, req.CertificationId, req.CertificateNumber,
            req.IssuedDate, req.ExpiryDate, req.EvidenceUrl);
        db.CooperativeCertifications.Add(cert);
        await uow.SaveChangesAsync(ct);
        return MapCert(cert);
    }
    private static CooperativeDto MapCoop(Cooperative c) =>
        new(c.Id, c.OwnerUserId, c.ProvinceId, c.Name, c.TaxCode, c.Address, c.Status.ToString(), c.RejectionReason, c.CreatedAt);
    private static CooperativeCertificationDto MapCert(CooperativeCertification c) =>
        new(c.Id, c.CooperativeId, c.CertificationId, c.CertificateNumber, c.IssuedDate, c.ExpiryDate, c.EvidenceUrl, c.Status.ToString(), c.RejectionReason);
}