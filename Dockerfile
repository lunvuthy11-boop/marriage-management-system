# Marriage Management System — Sana Thesis
# Python 3.12, standard library only — no pip packages to install.
FROM python:3.12-slim

WORKDIR /app
COPY app.py requirements.txt ./

# Database lives in /data so it survives container restarts (see docker-compose.yml)
ENV PORT=8000
ENV DB_FILE=/data/marriage.db
VOLUME ["/data"]

EXPOSE 8000

CMD ["python3", "app.py"]
