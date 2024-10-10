# Use a specific version of Node.js to ensure consistency
FROM node:18.17-alpine AS build

# Set the working directory
WORKDIR /home/app

# Copy only package.json and package-lock.json (if available) first to leverage caching
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy the rest of the application files
COPY . .

# Expose the port the app runs on
EXPOSE 4001

# Start the app
CMD ["npm", "start"]
