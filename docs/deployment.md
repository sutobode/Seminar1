# 🚀 Deployment Guide - HCXAI Banking System

## Production Deployment for Banking Environment

**Version**: 1.0.0  
**Environment**: Production Banking Infrastructure  
**Security Level**: High  

---

## 📋 Table of Contents

1. [System Requirements](#system-requirements)
2. [Pre-deployment Checklist](#pre-deployment-checklist)
3. [Infrastructure Setup](#infrastructure-setup)
4. [Security Configuration](#security-configuration)
5. [Database Setup](#database-setup)
6. [Application Deployment](#application-deployment)
7. [Load Balancing](#load-balancing)
8. [Monitoring Setup](#monitoring-setup)
9. [Backup & Recovery](#backup--recovery)
10. [Maintenance](#maintenance)

---

## 💻 System Requirements

### Production Hardware

#### Backend Server
- **CPU**: Intel Xeon 8+ cores, 3.0GHz+
- **RAM**: 32GB+ (recommended 64GB)
- **Storage**: 1TB SSD (NVMe preferred)
- **Network**: Gigabit Ethernet
- **OS**: Ubuntu 20.04 LTS or RHEL 8+

#### Database Server
- **CPU**: Intel Xeon 4+ cores
- **RAM**: 16GB+ 
- **Storage**: 500GB SSD with RAID 1
- **Network**: Gigabit Ethernet

#### Load Balancer
- **CPU**: 4+ cores
- **RAM**: 8GB+
- **Network**: 10 Gigabit preferred

### Software Stack
```yaml
Backend:
  - Python: 3.9+
  - FastAPI: 0.104+
  - scikit-learn: 1.3+
  - XGBoost: 2.0+
  - SHAP: 0.42+
  
Frontend:
  - Node.js: 18+
  - React: 18+
  - TypeScript: 5+
  
Database:
  - PostgreSQL: 14+
  - Redis: 7+ (caching)
  
Infrastructure:
  - Docker: 24+
  - Nginx: 1.22+
  - Certbot (SSL)
```

---

## ✅ Pre-deployment Checklist

### Security Requirements
- [ ] SSL certificates obtained
- [ ] Firewall rules configured  
- [ ] VPN access setup
- [ ] Database encryption enabled
- [ ] API authentication configured
- [ ] Audit logging enabled
- [ ] Backup procedures tested

### Compliance Requirements
- [ ] GDPR compliance verified
- [ ] Banking regulations reviewed
- [ ] Data privacy policies
- [ ] Access control policies
- [ ] Incident response plan
- [ ] Business continuity plan

### Technical Requirements
- [ ] Load testing completed
- [ ] Security testing passed
- [ ] Code review approved
- [ ] Documentation updated
- [ ] Training materials ready
- [ ] Support procedures defined

---

## 🏗️ Infrastructure Setup

### 1. Server Provisioning

#### Production Environment
```bash
# Server allocation
Backend Server: prod-hcxai-backend-01
Database Server: prod-hcxai-db-01  
Load Balancer: prod-hcxai-lb-01
```

#### Network Configuration
```yaml
Production Network: 10.10.100.0/24
  - Backend: 10.10.100.10
  - Database: 10.10.100.20
  - Load Balancer: 10.10.100.5
  
DMZ Network: 172.16.100.0/24
  - Public Interface: 172.16.100.10
```

### 2. Operating System Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y \
  python3.9 python3.9-venv python3-pip \
  postgresql-client redis-tools \
  nginx supervisor htop iotop \
  fail2ban ufw

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## 🔒 Security Configuration

### 1. SSL/TLS Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d hcxai-banking.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. API Authentication Setup

```python
# config/auth.py
AUTH_CONFIG = {
    "JWT_SECRET_KEY": "your_super_secure_secret_key",
    "JWT_ALGORITHM": "HS256",
    "ACCESS_TOKEN_EXPIRE_MINUTES": 60,
    "REFRESH_TOKEN_EXPIRE_DAYS": 30,
    "PASSWORD_MIN_LENGTH": 12,
    "REQUIRE_2FA": True
}
```

### 3. Database Security

```sql
-- Create application user
CREATE USER hcxai_app WITH ENCRYPTED PASSWORD 'secure_password';
CREATE DATABASE hcxai_production;
GRANT CONNECT ON DATABASE hcxai_production TO hcxai_app;

-- Enable row-level security
ALTER DATABASE hcxai_production SET row_security = on;
```

---

## 🗄️ Database Setup

### 1. PostgreSQL Installation

```bash
# Install PostgreSQL
sudo apt install postgresql-14 postgresql-contrib

# Configure PostgreSQL
sudo -u postgres psql
```

```sql
-- Database setup
CREATE DATABASE hcxai_production;
CREATE USER hcxai_app WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE hcxai_production TO hcxai_app;

-- Enable extensions
\c hcxai_production
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

### 2. Database Schema

```sql
-- Predictions table
CREATE TABLE predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id VARCHAR(50) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    loan_amount DECIMAL(15,2) NOT NULL,
    model_results JSONB NOT NULL,
    consensus_decision VARCHAR(10) NOT NULL,
    confidence_score DECIMAL(5,4) NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id VARCHAR(100),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_predictions_application_id ON predictions(application_id);
CREATE INDEX idx_predictions_created_at ON predictions(created_at);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

---

## 🚀 Application Deployment

### 1. Backend Deployment

```bash
# Create application directory
sudo mkdir -p /opt/hcxai-banking
sudo chown $USER:$USER /opt/hcxai-banking

# Clone repository
cd /opt/hcxai-banking
git clone https://github.com/your-org/hcxai-banking.git .

# Create virtual environment
python3.9 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements-prod.txt

# Create configuration
cp .env.example .env.production
# Edit .env.production with production values
```

#### Production Environment File
```bash
# .env.production
ENV=production
DEBUG=false

# Database
DATABASE_URL=postgresql://hcxai_app:password@10.10.100.20:5432/hcxai_production
REDIS_URL=redis://10.10.100.30:6379/0

# Security  
SECRET_KEY=your_super_secure_secret_key
JWT_SECRET_KEY=your_jwt_secret_key
CORS_ORIGINS=https://hcxai-banking.yourdomain.com

# Models
MODEL_PATH=/opt/hcxai-banking/model/
DATA_PATH=/opt/hcxai-banking/data/

# Logging
LOG_LEVEL=INFO
LOG_FILE=/var/log/hcxai-banking/app.log

# API Keys
DEEPSEEK_API_KEY=your_deepseek_api_key

# Monitoring
SENTRY_DSN=your_sentry_dsn
```

### 2. Supervisor Configuration

```ini
# /etc/supervisor/conf.d/hcxai-banking.conf
[program:hcxai-backend]
command=/opt/hcxai-banking/venv/bin/python server.py
directory=/opt/hcxai-banking
user=hcxai
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/var/log/hcxai-banking/backend.log
stderr_logfile=/var/log/hcxai-banking/backend_error.log
environment=ENV=production
```

```bash
# Start services
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start hcxai-backend
```

### 3. Frontend Deployment

```bash
# Build frontend
cd /opt/hcxai-banking/frontend
npm ci --production
npm run build

# Copy to web directory
sudo mkdir -p /var/www/hcxai-banking
sudo cp -r dist/* /var/www/hcxai-banking/
sudo chown -R www-data:www-data /var/www/hcxai-banking
```

---
## ⚖️ Load Balancing

### Nginx Configuration

```nginx
# /etc/nginx/sites-available/hcxai-banking
upstream backend {
    server 10.10.100.10:8502;
    # Add more backend servers for HA
    # server 10.10.100.11:8502;
}

server {
    listen 80;
    server_name hcxai-banking.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name hcxai-banking.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/hcxai-banking.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/hcxai-banking.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    # Frontend
    location / {
        root /var/www/hcxai-banking;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # Caching for static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API Proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint
    location /health {
        access_log off;
        proxy_pass http://backend/api/models/health;
    }
}
```

```bash
# Enable site and restart Nginx
sudo ln -s /etc/nginx/sites-available/hcxai-banking /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 📊 Monitoring Setup

### 1. Application Monitoring

```python
# monitoring/health_check.py
import requests
import time
import logging
from dataclasses import dataclass
from typing import Dict, Any

@dataclass
class HealthStatus:
    service: str
    status: str
    response_time: float
    details: Dict[str, Any]

class HealthMonitor:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.logger = logging.getLogger(__name__)
    
    def check_api_health(self) -> HealthStatus:
        start_time = time.time()
        try:
            response = requests.get(
                f"{self.base_url}/api/models/health",
                timeout=10
            )
            response_time = time.time() - start_time
            
            if response.status_code == 200:
                data = response.json()
                return HealthStatus(
                    service="api",
                    status="healthy" if data.get("status") == "healthy" else "unhealthy",
                    response_time=response_time,
                    details=data
                )
            else:
                return HealthStatus(
                    service="api",
                    status="unhealthy",
                    response_time=response_time,
                    details={"error": f"HTTP {response.status_code}"}
                )
        except Exception as e:
            response_time = time.time() - start_time
            return HealthStatus(
                service="api",
                status="unhealthy",
                response_time=response_time,
                details={"error": str(e)}
            )
```

### 2. System Metrics

```bash
# Install monitoring tools
sudo apt install prometheus node-exporter grafana

# Configure Prometheus
# /etc/prometheus/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'hcxai-backend'
    static_configs:
      - targets: ['localhost:8502']
    metrics_path: '/metrics'
    scrape_interval: 30s

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']
```

### 3. Log Management

```bash
# Configure log rotation
sudo tee /etc/logrotate.d/hcxai-banking <<EOF
/var/log/hcxai-banking/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    copytruncate
    create 0644 hcxai hcxai
}
EOF
```

---

## 💾 Backup & Recovery

### 1. Database Backup

```bash
#!/bin/bash
# /opt/scripts/backup_database.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/database"
DB_NAME="hcxai_production"
DB_USER="hcxai_app"

# Create backup directory
mkdir -p $BACKUP_DIR

# Create database backup
pg_dump -h 10.10.100.20 -U $DB_USER -d $DB_NAME > $BACKUP_DIR/hcxai_${DATE}.sql

# Compress backup
gzip $BACKUP_DIR/hcxai_${DATE}.sql

# Clean old backups (keep 30 days)
find $BACKUP_DIR -name "hcxai_*.sql.gz" -mtime +30 -delete

# Upload to S3 (optional)
# aws s3 cp $BACKUP_DIR/hcxai_${DATE}.sql.gz s3://your-backup-bucket/database/

echo "Database backup completed: hcxai_${DATE}.sql.gz"
```

### 2. Model Backup

```bash
#!/bin/bash
# /opt/scripts/backup_models.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/models"
MODEL_DIR="/opt/hcxai-banking/model"

mkdir -p $BACKUP_DIR

# Create model archive
tar -czf $BACKUP_DIR/models_${DATE}.tar.gz -C $MODEL_DIR .

# Clean old backups
find $BACKUP_DIR -name "models_*.tar.gz" -mtime +7 -delete

echo "Models backup completed: models_${DATE}.tar.gz"
```

### 3. Automated Backup Schedule

```bash
# Add to crontab
sudo crontab -e

# Database backup daily at 2 AM
0 2 * * * /opt/scripts/backup_database.sh >> /var/log/backup.log 2>&1

# Model backup daily at 3 AM
0 3 * * * /opt/scripts/backup_models.sh >> /var/log/backup.log 2>&1

# Application backup weekly on Sunday at 1 AM
0 1 * * 0 /opt/scripts/backup_application.sh >> /var/log/backup.log 2>&1
```

---

## 🔧 Maintenance

### 1. Regular Maintenance Tasks

#### Daily Tasks
```bash
#!/bin/bash
# /opt/scripts/daily_maintenance.sh

echo "$(date): Starting daily maintenance"

# Check disk space
df -h | grep -E "(95%|9[6-9]%|100%)" && echo "WARNING: Disk space low"

# Check service status
systemctl is-active --quiet supervisor || echo "ERROR: Supervisor not running"
systemctl is-active --quiet nginx || echo "ERROR: Nginx not running"
systemctl is-active --quiet postgresql || echo "ERROR: PostgreSQL not running"

# Check application health
python3 /opt/scripts/health_check.py

# Clean temporary files
find /tmp -name "*.tmp" -mtime +1 -delete

# Rotate logs
sudo logrotate -f /etc/logrotate.d/hcxai-banking

echo "$(date): Daily maintenance completed"
```

#### Weekly Tasks
```bash
#!/bin/bash
# /opt/scripts/weekly_maintenance.sh

echo "$(date): Starting weekly maintenance"

# Update system packages (non-interactive)
sudo apt update && sudo apt list --upgradable

# Check SSL certificate expiration
openssl x509 -in /etc/letsencrypt/live/hcxai-banking.yourdomain.com/cert.pem -noout -dates

# Database maintenance
sudo -u postgres psql -d hcxai_production -c "VACUUM ANALYZE;"

# Generate weekly report
python3 /opt/scripts/generate_weekly_report.py

echo "$(date): Weekly maintenance completed"
```

### 2. Model Updates

```python
# /opt/scripts/update_models.py
import subprocess
import shutil
from pathlib import Path
from datetime import datetime

def update_models():
    """Update ML models with latest data"""
    
    # Backup current models
    backup_dir = Path(f"/backup/models/pre_update_{datetime.now().strftime('%Y%m%d_%H%M%S')}")
    backup_dir.mkdir(parents=True, exist_ok=True)
    
    model_dir = Path("/opt/hcxai-banking/model")
    shutil.copytree(model_dir, backup_dir)
    
    # Retrain models
    result = subprocess.run([
        "/opt/hcxai-banking/venv/bin/python",
        "/opt/hcxai-banking/model/multi_model_training.py"
    ], capture_output=True, text=True)
    
    if result.returncode == 0:
        print("Models updated successfully")
        # Restart application to load new models
        subprocess.run(["sudo", "supervisorctl", "restart", "hcxai-backend"])
    else:
        print(f"Model update failed: {result.stderr}")
        # Restore backup
        shutil.rmtree(model_dir)
        shutil.copytree(backup_dir, model_dir)

if __name__ == "__main__":
    update_models()
```

### 3. Security Updates

```bash
#!/bin/bash
# /opt/scripts/security_updates.sh

echo "$(date): Checking for security updates"

# Update package lists
sudo apt update

# Install security updates only
sudo apt list --upgradable | grep -i security

# Prompt for manual review
echo "Review security updates above. Apply? (y/n)"
read -r response

if [[ "$response" == "y" ]]; then
    sudo unattended-upgrade --dry-run
    sudo unattended-upgrade
    echo "Security updates applied"
    
    # Check if restart required
    if [[ -f /var/run/reboot-required ]]; then
        echo "System restart required"
        cat /var/run/reboot-required.pkgs
    fi
fi
```

---

## 🚨 Troubleshooting

### Common Issues

#### 1. Application Won't Start
```bash
# Check logs
sudo tail -f /var/log/hcxai-banking/backend.log
sudo supervisorctl status hcxai-backend

# Common fixes
sudo supervisorctl restart hcxai-backend
sudo systemctl restart supervisor

# Check dependencies
source /opt/hcxai-banking/venv/bin/activate
pip check
```

#### 2. Database Connection Issues
```bash
# Test connection
pg_isready -h 10.10.100.20 -p 5432 -U hcxai_app

# Check database logs
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Check network connectivity
telnet 10.10.100.20 5432
```

#### 3. High Memory Usage
```bash
# Check memory usage
free -h
ps aux --sort=-%mem | head -10

# Check model loading
ls -la /opt/hcxai-banking/model/*.pkl
du -sh /opt/hcxai-banking/model/

# Restart application
sudo supervisorctl restart hcxai-backend
```

#### 4. SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew --dry-run
sudo certbot renew

# Check Nginx configuration
sudo nginx -t
sudo systemctl reload nginx
```

### Emergency Procedures

#### 1. Service Restoration
```bash
# Quick service restoration
#!/bin/bash
echo "Emergency service restoration"

# Stop all services
sudo supervisorctl stop all
sudo systemctl stop nginx

# Start database
sudo systemctl start postgresql
sleep 5

# Start application
sudo supervisorctl start hcxai-backend
sleep 10

# Start web server
sudo systemctl start nginx

# Verify health
curl -k https://localhost/health
```

#### 2. Database Recovery
```bash
# Restore from backup
#!/bin/bash
BACKUP_FILE="/backup/database/hcxai_20240713_020001.sql.gz"

# Stop application
sudo supervisorctl stop hcxai-backend

# Drop and recreate database
sudo -u postgres dropdb hcxai_production
sudo -u postgres createdb hcxai_production

# Restore from backup
gunzip -c $BACKUP_FILE | sudo -u postgres psql hcxai_production

# Restart application
sudo supervisorctl start hcxai-backend
```

---

## 📞 Support Contacts

### Production Support
- **Primary**: DevOps Team - devops@yourbank.com
- **Secondary**: Application Team - hcxai-support@yourbank.com
- **Emergency**: 24/7 Hotline - +1-xxx-xxx-xxxx

### Escalation Matrix
1. **Level 1**: Application Issues - Development Team
2. **Level 2**: Infrastructure Issues - DevOps Team  
3. **Level 3**: Security Issues - Security Team
4. **Level 4**: Business Critical - Management Team

---

<div align="center">

**🏆 Production-Ready HCXAI Banking Deployment**

*Secure • Scalable • Monitored • Maintainable*

</div>