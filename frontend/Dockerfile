# Use official nginx image
FROM nginx:alpine

# Copy your HTML file to nginx web directory
COPY index.html /usr/share/nginx/html/index.html

# Copy custom nginx configuration (optional)
# COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]