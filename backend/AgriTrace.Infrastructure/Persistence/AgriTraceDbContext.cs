using AgriTrace.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.Infrastructure.Persistence;

public sealed class AgriTraceDbContext(DbContextOptions<AgriTraceDbContext> options)
    : IdentityDbContext<AppUser, AppRole, Guid>(options)
{
    public DbSet<Region> Regions => Set<Region>();
    public DbSet<Province> Provinces => Set<Province>();
    public DbSet<Cooperative> Cooperatives => Set<Cooperative>();
    public DbSet<Certification> Certifications => Set<Certification>();
    public DbSet<CooperativeCertification> CooperativeCertifications => Set<CooperativeCertification>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<HarvestBatch> HarvestBatches => Set<HarvestBatch>();
    public DbSet<FarmingLog> FarmingLogs => Set<FarmingLog>();
    public DbSet<QrStamp> QrStamps => Set<QrStamp>();
    public DbSet<QrScanLog> QrScanLogs => Set<QrScanLog>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<ViolationReport> ViolationReports => Set<ViolationReport>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        var isPostgres = Database.IsNpgsql();
        modelBuilder.Entity<AppUser>(b => b.Property(x => x.DisplayName).HasMaxLength(200));

        // 1. Geography
        modelBuilder.Entity<Region>(b =>
        {
            b.ToTable("regions");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).ValueGeneratedNever();
            b.Property(x => x.Code).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.Name).HasMaxLength(100).IsRequired();
            b.HasIndex(x => x.Code).IsUnique();
        });

        modelBuilder.Entity<Province>(b =>
        {
            b.ToTable("provinces");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).ValueGeneratedNever();
            b.Property(x => x.Code).HasMaxLength(20).IsRequired();
            b.Property(x => x.Name).HasMaxLength(120).IsRequired();
            b.HasIndex(x => x.Code).IsUnique();
            b.HasIndex(x => x.RegionId);
            b.HasOne<Region>().WithMany().HasForeignKey(x => x.RegionId).OnDelete(DeleteBehavior.Restrict);
        });

        // 2. Cooperative & Certifications
        modelBuilder.Entity<Cooperative>(b =>
        {
            b.ToTable("cooperatives");
            b.HasKey(x => x.Id);
            b.Property(x => x.Name).HasMaxLength(200).IsRequired();
            b.Property(x => x.TaxCode).HasMaxLength(50).IsRequired();
            b.Property(x => x.Address).HasMaxLength(300).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.RejectionReason).HasMaxLength(500);
            b.HasIndex(x => x.TaxCode).IsUnique();
            b.HasIndex(x => x.ProvinceId);
            b.HasIndex(x => x.OwnerUserId);
            b.HasOne<Province>().WithMany().HasForeignKey(x => x.ProvinceId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<AppUser>().WithMany().HasForeignKey(x => x.OwnerUserId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Certification>(b =>
        {
            b.ToTable("certifications");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).ValueGeneratedNever();
            b.Property(x => x.Type).HasConversion<string>().HasMaxLength(30).IsRequired();
            b.Property(x => x.Name).HasMaxLength(150).IsRequired();
            b.Property(x => x.IssuingAuthority).HasMaxLength(200).IsRequired();
            b.HasIndex(x => x.Type).IsUnique();
        });

        modelBuilder.Entity<CooperativeCertification>(b =>
        {
            b.ToTable("cooperative_certifications");
            b.HasKey(x => x.Id);
            b.Property(x => x.CertificateNumber).HasMaxLength(100).IsRequired();
            b.Property(x => x.EvidenceUrl).HasMaxLength(500).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.RejectionReason).HasMaxLength(500);
            b.HasIndex(x => x.CertificateNumber).IsUnique();
            b.HasIndex(x => new { x.CooperativeId, x.Status, x.ExpiryDate });
            b.HasOne<Cooperative>().WithMany().HasForeignKey(x => x.CooperativeId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne<Certification>().WithMany().HasForeignKey(x => x.CertificationId).OnDelete(DeleteBehavior.Restrict);
        });

        // 3. Products, HarvestBatches (xmin + Partial Index), FarmingLogs & QR
        modelBuilder.Entity<Product>(b =>
        {
            b.ToTable("products", t => t.HasCheckConstraint("ck_products_base_price", "\"BasePrice\" > 0"));
            b.HasKey(x => x.Id);
            b.Property(x => x.Category).HasMaxLength(100).IsRequired();
            b.Property(x => x.Name).HasMaxLength(200).IsRequired();
            b.Property(x => x.Description).HasMaxLength(2000);
            b.Property(x => x.Unit).HasMaxLength(30).IsRequired();
            b.Property(x => x.BasePrice).HasPrecision(18, 2);
            if (isPostgres) b.Property(x => x.MetadataJson).HasColumnType("jsonb");
            b.HasIndex(x => new { x.CooperativeId, x.IsActive });
            b.HasOne<Cooperative>().WithMany().HasForeignKey(x => x.CooperativeId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<HarvestBatch>(b =>
        {
            b.ToTable("harvest_batches", t =>
            {
                t.HasCheckConstraint("ck_batches_available_qty", "\"AvailableQuantity\" >= 0");
                t.HasCheckConstraint("ck_batches_initial_qty", "\"InitialQuantity\" >= 0");
            });
            b.HasKey(x => x.Id);
            b.Property(x => x.BatchCode).HasMaxLength(60).IsRequired();
            b.Property(x => x.InitialQuantity).HasPrecision(18, 3);
            b.Property(x => x.AvailableQuantity).HasPrecision(18, 3);
            b.Property(x => x.UnitPrice).HasPrecision(18, 2);
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.RecallReason).HasMaxLength(500);
            if (isPostgres)
            {
                b.Property(x => x.MetadataJson).HasColumnType("jsonb");
                // Cột hệ thống xmin của PostgreSQL chống bán âm kho đồng thời (Optimistic Concurrency)
                b.Property<uint>("xmin").HasColumnType("xid").ValueGeneratedOnAddOrUpdate().IsConcurrencyToken();
            }
            b.HasIndex(x => x.BatchCode).IsUnique();
            b.HasIndex(x => x.ProductId).HasFilter("\"Status\" = 'Harvested' AND \"AvailableQuantity\" > 0");
            b.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Cooperative>().WithMany().HasForeignKey(x => x.CooperativeId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<FarmingLog>(b =>
        {
            b.ToTable("farming_logs", t => t.HasCheckConstraint("ck_logs_quarantine_days", "\"QuarantineDays\" >= 0"));
            b.HasKey(x => x.Id);
            b.Property(x => x.ActivityType).HasConversion<string>().HasMaxLength(30).IsRequired();
            b.Property(x => x.Description).HasMaxLength(1000).IsRequired();
            b.Property(x => x.MaterialName).HasMaxLength(200);
            b.Property(x => x.PreviousHash).HasMaxLength(64).IsRequired();
            b.Property(x => x.CurrentHash).HasMaxLength(64).IsRequired();
            b.HasIndex(x => new { x.BatchId, x.SequenceNo }).IsUnique();
            b.HasOne<HarvestBatch>().WithMany().HasForeignKey(x => x.BatchId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<QrStamp>(b =>
        {
            b.ToTable("qr_stamps");
            b.HasKey(x => x.Id);
            b.Property(x => x.TokenHash).HasMaxLength(64).IsRequired();
            b.Property(x => x.SignedPayload).HasMaxLength(1000).IsRequired();
            b.Property(x => x.RevokedReason).HasMaxLength(500);
            b.HasIndex(x => x.BatchId).IsUnique();
            b.HasIndex(x => x.TokenHash).IsUnique();
            b.HasOne<HarvestBatch>().WithMany().HasForeignKey(x => x.BatchId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<QrScanLog>(b =>
        {
            b.ToTable("qr_scan_logs");
            b.HasKey(x => x.Id);
            b.Property(x => x.IpHash).HasMaxLength(64);
            b.Property(x => x.UserAgent).HasMaxLength(256);
            b.HasIndex(x => new { x.QrStampId, x.ScannedAt });
            b.HasOne<QrStamp>().WithMany().HasForeignKey(x => x.QrStampId).OnDelete(DeleteBehavior.Cascade);
        });

        // 4. Orders, Reviews, ViolationReports & AuditLogs
        modelBuilder.Entity<Order>(b =>
        {
            b.ToTable("orders");
            b.HasKey(x => x.Id);
            b.Property(x => x.OrderCode).HasMaxLength(40).IsRequired();
            b.Property(x => x.ShippingAddress).HasMaxLength(300).IsRequired();
            b.Property(x => x.SubtotalAmount).HasPrecision(18, 2);
            b.Property(x => x.ShippingFee).HasPrecision(18, 2);
            b.Property(x => x.PlatformCommissionAmount).HasPrecision(18, 2);
            b.Property(x => x.TotalAmount).HasPrecision(18, 2);
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.IdempotencyKey).HasMaxLength(100).IsRequired();
            b.Property(x => x.CancellationReason).HasMaxLength(500);
            b.HasIndex(x => x.OrderCode).IsUnique();
            b.HasIndex(x => x.IdempotencyKey).IsUnique();
            b.HasIndex(x => new { x.Status, x.CompletedAt });
            b.HasOne<AppUser>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Province>().WithMany().HasForeignKey(x => x.ShippingProvinceId).OnDelete(DeleteBehavior.Restrict);
            b.HasMany(x => x.Items).WithOne().HasForeignKey(x => x.OrderId).OnDelete(DeleteBehavior.Cascade);
            b.Navigation(x => x.Items).UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        modelBuilder.Entity<OrderItem>(b =>
        {
            b.ToTable("order_items", t => t.HasCheckConstraint("ck_order_items_qty", "\"Quantity\" > 0"));
            b.HasKey(x => x.Id);
            b.Property(x => x.Quantity).HasPrecision(18, 3);
            b.Property(x => x.UnitPrice).HasPrecision(18, 2);
            b.Property(x => x.LineTotal).HasPrecision(18, 2);
            b.HasIndex(x => new { x.CooperativeId, x.OrderId });
            b.HasOne<HarvestBatch>().WithMany().HasForeignKey(x => x.BatchId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Cooperative>().WithMany().HasForeignKey(x => x.CooperativeId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Review>(b =>
        {
            b.ToTable("reviews", t => t.HasCheckConstraint("ck_reviews_rating", "\"Rating\" BETWEEN 1 AND 5"));
            b.HasKey(x => x.Id);
            b.Property(x => x.Comment).HasMaxLength(1000);
            b.HasIndex(x => x.OrderItemId).IsUnique();
            b.HasIndex(x => x.ProductId);
            b.HasOne<OrderItem>().WithMany().HasForeignKey(x => x.OrderItemId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<AppUser>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ViolationReport>(b =>
        {
            b.ToTable("violation_reports");
            b.HasKey(x => x.Id);
            b.Property(x => x.Reason).HasMaxLength(1000).IsRequired();
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
            b.Property(x => x.ResolutionNote).HasMaxLength(1000);
            b.HasIndex(x => new { x.Status, x.CreatedAt });
            b.HasOne<AppUser>().WithMany().HasForeignKey(x => x.ReporterId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne<HarvestBatch>().WithMany().HasForeignKey(x => x.BatchId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<AuditLog>(b =>
        {
            b.ToTable("audit_logs");
            b.HasKey(x => x.Id);
            b.Property(x => x.Action).HasMaxLength(100).IsRequired();
            b.Property(x => x.EntityName).HasMaxLength(100).IsRequired();
            b.Property(x => x.EntityId).HasMaxLength(100).IsRequired();
            if (isPostgres)
            {
                b.Property(x => x.OldValuesJson).HasColumnType("jsonb");
                b.Property(x => x.NewValuesJson).HasColumnType("jsonb");
            }
            b.HasIndex(x => new { x.EntityName, x.CreatedAt });
        });

        modelBuilder.Entity<RefreshToken>(b =>
        {
            b.ToTable("refresh_tokens");
            b.HasKey(x => x.Id);
            b.Property(x => x.TokenHash).HasMaxLength(64).IsRequired();
            b.Property(x => x.ReplacedByHash).HasMaxLength(64);
            b.HasIndex(x => x.TokenHash).IsUnique();
            b.HasIndex(x => x.UserId);
            b.HasOne<AppUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

    }
}