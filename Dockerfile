FROM python:3.14-slim

COPY requirements.txt test-requirements.txt ./
RUN pip install -r test-requirements.txt

ADD dict /app/dict
ADD game /app/game
ADD shlyapa /app/shlyapa
ADD robot /app/robot
ADD app.py ai.py settings.py /app/
WORKDIR /app

EXPOSE 8088

CMD [ "gunicorn", "--bind", "0.0.0.0:8088", "--worker-class", "aiohttp.worker.GunicornWebWorker", "--workers=1", "--threads=8", "app:app" ]
