from pydantic import computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
  DB_URL: str | None = None

  DB_USER: str
  DB_PASSWORD: str
  DB_HOST: str
  DB_PORT: str
  DB_NAME: str

  JWT_SECRET: str
  ACCESS_TOKEN_EXPIRE_MINUTES: int
  ALGORITHM: str
  
  @computed_field
  def db_url(self) -> str:
    
    if self.DB_URL:
      return self.DB_URL
    return f"postgresql+psycopg://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
  model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()