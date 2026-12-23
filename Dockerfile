FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY pre pre
RUN useradd -r app && mkdir /data && chown app /data
USER app
CMD ["python", "-m", "pre.cli", "--db", "/data/pre.db", "worker"]
