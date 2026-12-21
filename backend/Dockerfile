FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY global.json ./
COPY AgriTrace.Domain/AgriTrace.Domain.csproj AgriTrace.Domain/
COPY AgriTrace.Application/AgriTrace.Application.csproj AgriTrace.Application/
COPY AgriTrace.Infrastructure/AgriTrace.Infrastructure.csproj AgriTrace.Infrastructure/
COPY AgriTrace.API/AgriTrace.API.csproj AgriTrace.API/
RUN dotnet restore AgriTrace.API/AgriTrace.API.csproj

COPY . .
RUN dotnet publish AgriTrace.API/AgriTrace.API.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
RUN mkdir -p /app/wwwroot/uploads
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "AgriTrace.API.dll"]