param(
  [Parameter(Mandatory=$true)][string]$DatabaseUrl,
  [int]$GatewayPort = 8080
)

$repoRoot = Split-Path $PSScriptRoot -Parent

function Start-ServiceProc($name, $dir, $envs) {
  $cmd = "$($envs) ; npm run dev"
  Start-Process powershell -ArgumentList "-NoProfile", "-Command", $cmd -WorkingDirectory $dir
  Write-Host "Started $name"
}

# Gateway
Start-ServiceProc "gateway" "$repoRoot\corebank\services\gateway" "`$env:PORT=$GatewayPort; `$env:AUTH_SERVICE_URL='http://localhost:9001'; `$env:USER_SERVICE_URL='http://localhost:9002'; `$env:CUSTOMER_SERVICE_URL='http://localhost:9003'; `$env:ACCOUNT_SERVICE_URL='http://localhost:9004'; `$env:TRANSACTION_SERVICE_URL='http://localhost:9005'; `$env:APPROVAL_SERVICE_URL='http://localhost:9006'; `$env:BRANCH_SERVICE_URL='http://localhost:9007'; `$env:NOTIFICATION_SERVICE_URL='http://localhost:9008'; `$env:AUDIT_SERVICE_URL='http://localhost:9009'"

# Services
Start-ServiceProc "auth" "$repoRoot\corebank\services\auth-service" "`$env:PORT=9001; `$env:DATABASE_URL='$DatabaseUrl'; `$env:JWT_ACCESS_SECRET='dev-access'; `$env:JWT_REFRESH_SECRET='dev-refresh'; `$env:JWT_ACCESS_EXPIRES='15m'; `$env:JWT_REFRESH_EXPIRES='7d'"
Start-ServiceProc "user" "$repoRoot\corebank\services\user-service" "`$env:PORT=9002; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "customer" "$repoRoot\corebank\services\customer-service" "`$env:PORT=9003; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "account" "$repoRoot\corebank\services\account-service" "`$env:PORT=9004; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "transaction" "$repoRoot\corebank\services\transaction-service" "`$env:PORT=9005; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "approval" "$repoRoot\corebank\services\approval-service" "`$env:PORT=9006; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "branch" "$repoRoot\corebank\services\branch-service" "`$env:PORT=9007; `$env:DATABASE_URL='$DatabaseUrl'"
Start-ServiceProc "notification" "$repoRoot\corebank\services\notification-service" "`$env:PORT=9008; `$env:DATABASE_URL='$DatabaseUrl'; `$env:OTP_EXPIRATION_MIN='5'"
Start-ServiceProc "audit" "$repoRoot\corebank\services\audit-service" "`$env:PORT=9009; `$env:DATABASE_URL='$DatabaseUrl'"

# Frontend
Start-ServiceProc "frontend" "$repoRoot\core-banking-hub-74" "`$env:VITE_API_BASE_URL='http://localhost:$GatewayPort/api'"

Write-Host "All services starting. Gateway: http://localhost:$GatewayPort/api"
