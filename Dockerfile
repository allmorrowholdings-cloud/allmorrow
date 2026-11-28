FROM node:20-alpine
WORKDIR /app
COPY . .
RUN addgroup -S allmorrow && adduser -S allmorrow -G allmorrow && chown -R allmorrow:allmorrow /app
USER allmorrow
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/ || exit 1
CMD ["node","preview/server.mjs"]
