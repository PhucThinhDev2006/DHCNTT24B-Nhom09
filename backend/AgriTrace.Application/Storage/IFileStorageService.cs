namespace AgriTrace.Application.Storage;

public sealed record UploadedFileResult(string Url, string FileName, long SizeBytes);

/// <summary>
/// Abstraction lưu trữ file ảnh (DIP): hiện tại dùng LocalFileStorageService (wwwroot/uploads),
/// có thể thay thế bằng S3 / Cloudflare R2 / Cloudinary mà không đổi Controller hay Frontend.
/// </summary>
public interface IFileStorageService
{
    Task<UploadedFileResult> SaveProductImageAsync(
        Stream content,
        string originalFileName,
        string contentType,
        long length,
        CancellationToken ct = default);
}
