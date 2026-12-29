# Debian (e não Alpine): o ONNX e o LanceDB precisam de glibc
FROM node:22-slim
WORKDIR /app
# sem isto o ONNX baixa, no Linux, centenas de MB de bibliotecas de placa de vídeo
ENV ONNXRUNTIME_NODE_INSTALL=skip ONNXRUNTIME_NODE_INSTALL_CUDA=skip
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
CMD ["node", "src/server.js"]
