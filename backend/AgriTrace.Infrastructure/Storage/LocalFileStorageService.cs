using AgriTrace.Application.Storage;
using AgriTrace.Domain.Exceptions;

namespace AgriTrace.Infrastructure.Storage;

public sealed class LocalFileStorageService(string webRootPath) : IFileStorageService
{
    private const long MaxFileSizeBytes = 5 * 1024 * 1024; // 5 MB

    private static readonly Dictionary<string, string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/jpg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".webp"
    };

    public async Task<UploadedFileResult> SaveProductImageAsync(
        Stream content,
        string originalFileName,
        string contentType,
        long length,
        CancellationToken ct = default)
    {
        if (length <= 0)
        {
            throw new BusinessRuleException("Tệp ảnh trống, vui lòng chọn ảnh hợp lệ.", "EMPTY_FILE");
        }
        if (length > MaxFileSizeBytes)
        {
            throw new BusinessRuleException("Kích thước ảnh tối đa 5 MB.", "FILE_TOO_LARGE");
        }

        var ext = Path.GetExtension(originalFileName ?? string.Empty);
        if (!AllowedContentTypes.TryGetValue(contentType ?? string.Empty, out var safeExt) ||
            (!string.IsNullOrEmpty(ext) && !AllowedExtensions.Contains(ext)))
        {
            throw new BusinessRuleException("Chỉ hỗ trợ định dạng JPG, PNG, WebP.", "INVALID_IMAGE_FORMAT");
        }

        // Validate magic bytes so disguised non-image files are rejected
        using var buffer = new MemoryStream((int)Math.Min(length, MaxFileSizeBytes));
        await content.CopyToAsync(buffer, ct);
        var bytes = buffer.ToArray();
        if (!HasValidImageSignature(bytes))
        {
            throw new BusinessRuleException("Nội dung tệp không phải hình ảnh JPG, PNG hoặc WebP hợp lệ.", "INVALID_IMAGE_SIGNATURE");
        }

        var productsFolder = Path.Combine(webRootPath, "uploads", "products");
        Directory.CreateDirectory(productsFolder);

        var fileName = $"{Guid.NewGuid():N}{safeExt}";
        var fullPath = Path.Combine(productsFolder, fileName);
        await File.WriteAllBytesAsync(fullPath, bytes, ct);

        return new UploadedFileResult($"/uploads/products/{fileName}", fileName, bytes.LongLength);
    }

    private static bool HasValidImageSignature(ReadOnlySpan<byte> bytes)
    {
        if (bytes.Length < 12) return false;

        // JPEG: FF D8 FF
        if (bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF) return true;

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if (bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47) return true;

        // WebP: RIFF....WEBP
        if (bytes[0] == 0x52 && bytes[1] == 0x49 && bytes[2] == 0x46 && bytes[3] == 0x46 &&
            bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50)
        {
            return true;
        }

        return false;
    }
}
