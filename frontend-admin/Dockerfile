# ============================================
# 阶段1: 构建 (使用 BUILDPLATFORM 确保构建效率)
# ============================================
FROM --platform=$BUILDPLATFORM node:20-alpine AS builder

WORKDIR /app

# 只复制 package.json（项目无 lock 文件）
COPY package.json ./
RUN npm install --registry=https://registry.npmmirror.com

COPY . .
RUN npm run build

# ============================================
# 阶段2: 生产镜像 (nginx:alpine 原生支持 ARM64 + AMD64)
# ============================================
FROM nginx:1.25-alpine

# 复制构建产物到 nginx 静态目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 自定义 nginx 配置：监听 8081，支持 Vue Router history 模式
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8081

CMD ["nginx", "-g", "daemon off;"]
