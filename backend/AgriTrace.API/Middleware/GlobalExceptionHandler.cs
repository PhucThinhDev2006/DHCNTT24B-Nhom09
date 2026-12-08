using AgriTrace.Domain.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgriTrace.API.Middleware;

public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title, code, detail) = ex switch
        {
            BusinessRuleException b => (StatusCodes.Status422UnprocessableEntity, "Business Rule Violation", b.ErrorCode, b.Message),
            NotFoundException n => (StatusCodes.Status404NotFound, "Resource Not Found", n.ErrorCode, n.Message),
            ConflictException c => (StatusCodes.Status409Conflict, "Conflict", c.ErrorCode, c.Message),
            DbUpdateConcurrencyException => (StatusCodes.Status409Conflict, "Concurrency Conflict", "CONCURRENCY_CONFLICT", "Data was modified by another request. Please retry."),
            UnauthorizedAccessException u => (StatusCodes.Status401Unauthorized, "Unauthorized", "UNAUTHORIZED", u.Message),
            _ => (StatusCodes.Status500InternalServerError, "Internal Server Error", "INTERNAL_ERROR", "An unexpected error occurred.")
        };
        if (status >= 500)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}", ctx.Request.Method, ctx.Request.Path);
        }
        else
        {
            logger.LogWarning("Handled {Code} ({Status}) on {Method} {Path}: {Detail}", code, status, ctx.Request.Method, ctx.Request.Path, detail);
        }
        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Instance = ctx.Request.Path
        };
        problem.Extensions["errorCode"] = code;
        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(problem, ct);
        return true;
    }
}