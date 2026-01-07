from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "sqlite:///./finance_app.db"
    # Para producción: postgresql://user:password@localhost/finance_db
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production-min-32-chars-long"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 43200  # 30 días
    
    # Application
    APP_NAME: str = "Sistema de Control de Finanzas Personales"
    APP_VERSION: str = "1.0.0"
    
    # CORS
    CORS_ORIGINS: list = ["*"]
    
    # Alerts
    DEFAULT_ALERT_FREQUENCY_MINUTES: int = 150  # 2 horas y 30 minutos
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()