using System.Text.Json;
using AgriTrace.Domain.Enums;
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
    public async Task<IReadOnlyList<CooperativeDto>> GetMineAsync(Guid ownerUserId, CancellationToken ct = default)
    {
        var list = await db.Cooperatives
            .AsNoTracking()
            .Where(c => c.OwnerUserId == ownerUserId)
            .Select(c => new CooperativeDto(
                c.Id, c.OwnerUserId, c.ProvinceId, c.Name, c.TaxCode,
                c.Address, c.Status.ToString(), c.RejectionReason, c.CreatedAt))
            .ToListAsync(ct);
        return list.OrderByDescending(c => c.CreatedAt).ToList();
    }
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

    public async Task<IReadOnlyList<CooperativeCertificationDto>> GetMyCertificationsAsync(
        Guid ownerUserId, CancellationToken ct = default)
    {
        var coopIds = await db.Cooperatives
            .AsNoTracking()
            .Where(c => c.OwnerUserId == ownerUserId)
            .Select(c => c.Id)
            .ToListAsync(ct);

        return await db.CooperativeCertifications
            .AsNoTracking()
            .Where(c => coopIds.Contains(c.CooperativeId))
            .OrderByDescending(c => c.ExpiryDate)
            .Select(c => new CooperativeCertificationDto(
                c.Id, c.CooperativeId, c.CertificationId, c.CertificateNumber,
                c.IssuedDate, c.ExpiryDate, c.EvidenceUrl, c.Status.ToString(), c.RejectionReason))
            .ToListAsync(ct);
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

    public async Task<IReadOnlyList<CooperativeDto>> GetPendingCooperativesAsync(CancellationToken ct = default)
    {
        var list = await db.Cooperatives
            .AsNoTracking()
            .Where(c => c.Status == VerificationStatus.Pending)
            .Select(c => new CooperativeDto(
                c.Id, c.OwnerUserId, c.ProvinceId, c.Name, c.TaxCode,
                c.Address, c.Status.ToString(), c.RejectionReason, c.CreatedAt))
            .ToListAsync(ct);
        return list.OrderBy(c => c.CreatedAt).ToList();
    }

    public async Task<CooperativeDto> ReviewCooperativeAsync(
        Guid reviewerId, Guid cooperativeId, ReviewDecisionRequest req, CancellationToken ct = default)
    {
        var coop = await coopRepo.GetByIdAsync(cooperativeId, ct)
            ?? throw new NotFoundException(nameof(Cooperative), cooperativeId);

        var now = clock.GetUtcNow();
        var oldJson = JsonSerializer.Serialize(new { Status = coop.Status.ToString(), coop.RejectionReason });

        if (req.Approve)
        {
            coop.Approve(reviewerId, now);
        }
        else
        {
            coop.Reject(reviewerId, req.Reason ?? string.Empty, now);
        }
        var newJson = JsonSerializer.Serialize(new { Status = coop.Status.ToString(), coop.RejectionReason });
        db.AuditLogs.Add(AuditLog.Create(
            reviewerId, req.Approve ? "APPROVE_COOPERATIVE" : "REJECT_COOPERATIVE",
            nameof(Cooperative), coop.Id.ToString(), oldJson, newJson, now));
        await uow.SaveChangesAsync(ct);
        return MapCoop(coop);
    }

    public async Task<IReadOnlyList<CooperativeCertificationDto>> GetPendingCertificationsAsync(CancellationToken ct = default) =>
        await db.CooperativeCertifications
            .AsNoTracking()
            .Where(c => c.Status == VerificationStatus.Pending)
            .OrderBy(c => c.ExpiryDate)
            .Select(c => new CooperativeCertificationDto(
                c.Id, c.CooperativeId, c.CertificationId, c.CertificateNumber,
                c.IssuedDate, c.ExpiryDate, c.EvidenceUrl, c.Status.ToString(), c.RejectionReason))
            .ToListAsync(ct);

    public async Task<CooperativeCertificationDto> ReviewCertificationAsync(
        Guid reviewerId, Guid certId, ReviewDecisionRequest req, CancellationToken ct = default)
    {
        var cert = await db.CooperativeCertifications.FindAsync([certId], ct)
            ?? throw new NotFoundException(nameof(CooperativeCertification), certId);
        var now = clock.GetUtcNow();
        var oldJson = JsonSerializer.Serialize(new { Status = cert.Status.ToString(), cert.RejectionReason });
        if (req.Approve)
        {
            cert.Approve(reviewerId, now);
        }
        else
        {
            cert.Reject(reviewerId, req.Reason ?? string.Empty, now);
        }
        var newJson = JsonSerializer.Serialize(new { Status = cert.Status.ToString(), cert.RejectionReason });
        db.AuditLogs.Add(AuditLog.Create(
            reviewerId, req.Approve ? "APPROVE_CERTIFICATION" : "REJECT_CERTIFICATION",
            nameof(CooperativeCertification), cert.Id.ToString(), oldJson, newJson, now));
        await uow.SaveChangesAsync(ct);
        return MapCert(cert);
    }
    private static CooperativeDto MapCoop(Cooperative c) =>
        new(c.Id, c.OwnerUserId, c.ProvinceId, c.Name, c.TaxCode, c.Address, c.Status.ToString(), c.RejectionReason, c.CreatedAt);
    private static CooperativeCertificationDto MapCert(CooperativeCertification c) =>
        new(c.Id, c.CooperativeId, c.CertificationId, c.CertificateNumber, c.IssuedDate, c.ExpiryDate, c.EvidenceUrl, c.Status.ToString(), c.RejectionReason);
}