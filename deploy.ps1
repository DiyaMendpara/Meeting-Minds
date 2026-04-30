# Meeting Minds One-Click Deployment Script
# Usage: .\deploy.ps1 "Your commit message"

param (
    [Parameter(Mandatory=$true)]
    [string]$CommitMessage
)

$IP = "13.60.85.58"
$PEM = "meeting-minds.pem"
$SSH_USER = "ubuntu"
$REMOTE_PATH = "~/meeting-minds"

Write-Host "🚀 Starting deployment for: $CommitMessage" -ForegroundColor Cyan

# 1. Sync with GitHub
Write-Host "📦 Pushing to GitHub..." -ForegroundColor Yellow
git add .
git commit -m "$CommitMessage"
git push origin main

# 2. Create Update Packages
Write-Host "zipping files..." -ForegroundColor Yellow
if (Test-Path "backend_update.zip") { Remove-Item "backend_update.zip" }
if (Test-Path "frontend_update.zip") { Remove-Item "frontend_update.zip" }

Get-ChildItem -Path backend -Exclude node_modules,dist | Compress-Archive -DestinationPath backend_update.zip
Get-ChildItem -Path frontend\meeting-minds -Exclude node_modules,dist | Compress-Archive -DestinationPath frontend_update.zip

# 3. Upload to EC2
Write-Host "📤 Uploading to Server ($IP)..." -ForegroundColor Yellow
scp -i $PEM backend_update.zip "$($SSH_USER)@$($IP):~/"
scp -i $PEM frontend_update.zip "$($SSH_USER)@$($IP):~/"

# 4. Remote Execution
Write-Host "🛠️  Extracting and Building on Server..." -ForegroundColor Yellow
$RemoteCmd = @"
    # Backup envs
    cp $REMOTE_PATH/backend/.env ~/backend.env.bak
    cp $REMOTE_PATH/frontend/meeting-minds/.env ~/frontend.env.bak
    
    # Extract
    unzip -o ~/backend_update.zip -d $REMOTE_PATH/backend
    unzip -o ~/frontend_update.zip -d $REMOTE_PATH/frontend/meeting-minds
    
    # Restore envs
    cp ~/backend.env.bak $REMOTE_PATH/backend/.env
    cp ~/frontend.env.bak $REMOTE_PATH/frontend/meeting-minds/.env
    
    # Build Backend
    cd $REMOTE_PATH/backend
    rm -rf dist
    npm install --quiet
    npm run build
    
    # Build Frontend
    cd $REMOTE_PATH/frontend/meeting-minds
    rm -rf dist
    npm install --quiet
    NODE_OPTIONS='--max-old-space-size=1024' npm run build
    
    # Restart
    pm2 restart mm-backend
    sudo systemctl restart nginx
"@

ssh -i $PEM "$($SSH_USER)@$($IP)" $RemoteCmd

Write-Host "✅ Deployment Complete! App is live at http://$IP" -ForegroundColor Green
