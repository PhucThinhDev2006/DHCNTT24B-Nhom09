using AgriTrace.Application.Storage;
using AgriTrace.Domain.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgriTrace.API.Controllers;

[ApiController]
[Route("api/uploads")]
[Authorize]
public sealed class UploadsController(IFileStorageService storage) : ControllerBase
{
    [HttpPost("images")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<ActionResult<UploadedFileResult>> UploadProductImage(
        IFormFile? file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
        {
            throw new BusinessRuleException("Vui lòng chọn tệp ảnh để tải lên.", "FILE_REQUIRED");
        }

        await using var stream = file.OpenReadStream();
        var result = await storage.SaveProductImageAsync(
            stream, file.FileName, file.ContentType, file.Length, ct);

        return StatusCode(StatusCodes.Status201Created, result);
    }
}
